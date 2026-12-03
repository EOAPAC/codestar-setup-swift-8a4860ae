// Decides which Stripe mode a page address gets. Browser-safe and pure so it can be tested.
export type CheckoutSite = "live" | "preview";

const LIVE_HOSTS = ["www.entrepreneurawards.co", "entrepreneurawards.co"];
const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const STATIC_PREVIEW = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const DEV_PREVIEW = /^project--[0-9a-f-]{36}-dev$/;
const LIVE_PREVIEW = /^live--[0-9a-f-]{36}(?:-thr_[a-z0-9]+)?$/;

/** "live" for the public site, "preview" for Lovable preview addresses, null for anything else. */
export function checkoutSite(hostname: string, allowLocal = false): CheckoutSite | null {
  const host = hostname.trim().toLowerCase();
  if (LIVE_HOSTS.includes(host)) return "live";
  if (allowLocal && (host === "localhost" || host === "127.0.0.1")) return "preview";
  if (host.endsWith(".lovableproject.com") || host.endsWith(".lovableproject-dev.com")) return "preview";
  const suffix = PREVIEW_SUFFIXES.find((value) => host.endsWith(value));
  if (!suffix) return null;
  const labels = host.slice(0, -suffix.length).split(".");
  const first = labels[0] ?? "";
  if (labels.length <= 2 && (STATIC_PREVIEW.test(first) || DEV_PREVIEW.test(first))) return "preview";
  if (labels.length === 2 && LIVE_PREVIEW.test(first)) return "preview";
  return null;
}

/** Paid categories for a /complete session: every value must be on the form's list, 1 to 4 of them. */
export function checkoutQuantity(categories: readonly string[], allowed: readonly string[]): { values: string[]; quantity: number } | null {
  const unique = [...new Set(categories)];
  if (!unique.length || unique.some((value) => !allowed.includes(value))) return null;
  const values = allowed.filter((value) => unique.includes(value));
  return { values, quantity: values.length };
}
