import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
// The "pure" entry only loads Stripe.js from js.stripe.com when loadStripe runs, so other pages never fetch it.
import type { Stripe } from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js/pure";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { createEntryCheckout } from "@/lib/entry-checkout.functions";
import type { SavedEntry } from "@/content/entry-categories";
import { STRIPE_JS_URL } from "@/lib/stripe-js-url";

const LOAD_TIMEOUT_MS = 10_000;
type Phase = "loading" | "ready" | "failed";

/**
 * Starts fetching Stripe.js before the publishable key is known, so it loads alongside the session request.
 * loadStripe later picks up this same script tag instead of adding its own.
 */
function startStripeJs() {
  if (document.querySelector(`script[src="${STRIPE_JS_URL}"]`)) return;
  const script = document.createElement("script");
  script.src = STRIPE_JS_URL;
  document.head.appendChild(script);
}

/** Payment card for /complete. `fallback` is the payment-link button shown if the embedded checkout cannot load. */
export function EntryCheckout({ entry, fallback, className = "" }: { entry: SavedEntry; fallback: ReactNode; className?: string }) {
  const createCheckout = useServerFn(createEntryCheckout);
  const [phase, setPhase] = useState<Phase>("loading");
  const [session, setSession] = useState<{ stripe: Promise<Stripe | null>; clientSecret: string } | null>(null);
  const started = useRef(false);
  const holder = useRef<HTMLDivElement>(null);

  // One session per page view: Stripe allows a single embedded checkout, and React may run effects twice in development.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    startStripeJs();
    createCheckout({ data: { email: entry.email, firstName: entry.firstName, categories: entry.categories } })
      .then((result) => {
        if (!result.ok) return setPhase("failed");
        setSession({ stripe: loadStripe(result.publishableKey), clientSecret: result.clientSecret });
      })
      .catch(() => setPhase("failed"));
  }, [createCheckout, entry]);

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => setPhase((current) => (current === "loading" ? "failed" : current)), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // Stripe adds its own frame to the holder; the checkout counts as loaded once that frame has loaded.
  useEffect(() => {
    const node = holder.current;
    if (!session || !node) return;
    const ready = () => setPhase((current) => (current === "loading" ? "ready" : current));
    const watch = () => {
      const frame = node.querySelector("iframe");
      if (!frame) return false;
      frame.addEventListener("load", ready, { once: true });
      return true;
    };
    if (watch()) return;
    const observer = new MutationObserver(() => { if (watch()) observer.disconnect(); });
    observer.observe(node, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [session]);

  const options = useMemo(() => (session ? { fetchClientSecret: () => Promise.resolve(session.clientSecret) } : null), [session]);

  return (
    <section aria-labelledby="payment-heading" className={`rounded-2xl border border-border bg-card p-5 sm:p-6 ${className}`}>
      <div className="flex items-center justify-between gap-4">
        <h2 id="payment-heading" className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Lock className="h-4 w-4" aria-hidden="true" />
          Payment
        </h2>
        <p className="text-xs text-muted-foreground">Secured by Stripe</p>
      </div>

      {phase === "failed" ? (
        <div className="mt-4">
          <p className="text-sm text-muted-foreground">Checkout didn't load here. You can pay on Stripe's page instead.</p>
          {fallback}
        </div>
      ) : (
        <div className={`relative mt-4${phase === "loading" ? " min-h-[560px]" : ""}`}>
          {phase === "loading" && (
            <div role="status" className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-lg bg-muted text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Loading secure checkout
            </div>
          )}
          {session && options && (
            <div ref={holder}>
              <EmbeddedCheckoutProvider stripe={session.stripe} options={options}>
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Stripe processes the payment, so we never see your card details. Stripe emails your receipt.
      </p>
    </section>
  );
}
