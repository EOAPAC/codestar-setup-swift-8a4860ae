// Stripe calls for the /complete embedded checkout. Plain fetch, so it runs on the Worker runtime.
import { checkoutQuantity, checkoutSite, type CheckoutSite } from "./checkout-host";
import { HOME_ENTRY_CATEGORIES } from "@/content/home-entry";

const STRIPE = "https://api.stripe.com/v1";
// ui_mode "embedded_page" needs this version or later; pinned so the account default cannot change it.
const STRIPE_VERSION = "2026-03-25.dahlia";
const ENTRY_PRICE = "price_1UfNmIGd5RmL1wBx1H6bwgLi";
const ENTRY_CENTS = 12990;

export type EntryCheckoutInput = { email: string; firstName: string; categories: string[] };
export type EntryCheckoutResult =
  | { ok: true; clientSecret: string; publishableKey: string }
  | { ok: false; reason: "address" | "keys" | "entry" | "stripe" };

function siteFor(request: Request): { site: CheckoutSite; origin: string } | null {
  const allowLocal = import.meta.env.DEV;
  const candidates = [request.url, request.headers.get("origin") ?? ""];
  for (const candidate of candidates) {
    let url: URL;
    try { url = new URL(candidate); } catch { continue; }
    const site = checkoutSite(url.hostname, allowLocal);
    if (!site) continue;
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    return { site, origin: local ? url.origin : `https://${url.host}` };
  }
  return null;
}

function keysFor(site: CheckoutSite) {
  const secret = process.env[site === "live" ? "STRIPE_SECRET_KEY" : "STRIPE_TEST_SECRET_KEY"] ?? "";
  const publishable = process.env[site === "live" ? "STRIPE_PUBLISHABLE_KEY" : "STRIPE_TEST_PUBLISHABLE_KEY"] ?? "";
  if (!secret || !publishable) return null;
  // A live key saved under a test name would charge real cards from the preview, and the reverse would take no money.
  const test = (value: string) => value.includes("_test_");
  if (test(secret) !== (site === "preview") || test(publishable) !== (site === "preview")) return null;
  return { secret, publishable };
}

async function stripe(secret: string, method: "GET" | "POST", path: string, params?: URLSearchParams) {
  const res = await fetch(`${STRIPE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${secret}`,
      "Stripe-Version": STRIPE_VERSION,
      ...(params ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    ...(params ? { body: params } : {}),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, any>;
  return { ok: res.ok, status: res.status, json };
}

export async function createEntryCheckoutSession(request: Request, input: EntryCheckoutInput): Promise<EntryCheckoutResult> {
  const where = siteFor(request);
  if (!where) return { ok: false, reason: "address" };
  const keys = keysFor(where.site);
  if (!keys) return { ok: false, reason: "keys" };
  const paid = checkoutQuantity(input.categories, HOME_ENTRY_CATEGORIES.map((category) => category.value));
  if (!paid) return { ok: false, reason: "entry" };

  const build = (withNames: boolean) => {
    const params = new URLSearchParams({
      mode: "payment",
      ui_mode: "embedded_page",
      "line_items[0][quantity]": String(paid.quantity),
      customer_email: input.email,
      allow_promotion_codes: "true",
      billing_address_collection: "required",
      "metadata[source]": "ea-complete",
      "metadata[paid_count]": String(paid.quantity),
      "metadata[categories]": paid.values.join(","),
      "metadata[email]": input.email,
      "metadata[first_name]": input.firstName,
      return_url: `${where.origin}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
    });
    if (where.site === "live") {
      params.set("line_items[0][price]", ENTRY_PRICE);
    } else {
      // The live price does not exist in test mode.
      params.set("line_items[0][price_data][currency]", "usd");
      params.set("line_items[0][price_data][unit_amount]", String(ENTRY_CENTS));
      params.set("line_items[0][price_data][product_data][name]", "Entrepreneur Awards category entry");
    }
    if (withNames) {
      params.set("name_collection[individual][enabled]", "true");
      params.set("name_collection[individual][optional]", "false");
      params.set("name_collection[business][enabled]", "true");
      params.set("name_collection[business][optional]", "true");
    }
    return params;
  };

  try {
    let res = await stripe(keys.secret, "POST", "/checkout/sessions", build(true));
    if (!res.ok && String(res.json["error"]?.param ?? "").startsWith("name_collection")) {
      console.warn("[entry-checkout] name_collection rejected; session created without it");
      res = await stripe(keys.secret, "POST", "/checkout/sessions", build(false));
    }
    const clientSecret = res.json["client_secret"];
    if (!res.ok || typeof clientSecret !== "string") {
      console.error(`[entry-checkout] session failed: ${res.status} ${String(res.json["error"]?.code ?? res.json["error"]?.type ?? "")} ${String(res.json["error"]?.param ?? "")}`);
      return { ok: false, reason: "stripe" };
    }
    return { ok: true, clientSecret, publishableKey: keys.publishable };
  } catch {
    console.error("[entry-checkout] session request failed");
    return { ok: false, reason: "stripe" };
  }
}

export type CheckoutStatus = "complete" | "open" | "unknown";

export async function readCheckoutStatus(sessionId: string): Promise<CheckoutStatus> {
  const secret = process.env[sessionId.startsWith("cs_test_") ? "STRIPE_TEST_SECRET_KEY" : "STRIPE_SECRET_KEY"] ?? "";
  if (!secret) return "unknown";
  try {
    const res = await stripe(secret, "GET", `/checkout/sessions/${encodeURIComponent(sessionId)}`);
    const status = res.ok ? res.json["status"] : "";
    return status === "complete" || status === "open" ? status : "unknown";
  } catch {
    return "unknown";
  }
}
