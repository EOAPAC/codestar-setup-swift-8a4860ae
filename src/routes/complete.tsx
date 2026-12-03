import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { FileCheck, ReceiptText } from "lucide-react";
import { EntryCheckout } from "@/components/entry-checkout";
import { SAVED_ENTRY_KEY, amountDue, checkoutUrl, orderCategories, paidCount, type SavedEntry } from "@/content/entry-categories";
import { homeEntryCategoryName } from "@/content/home-entry";
import { STRIPE_JS_URL } from "@/lib/stripe-js-url";

export const Route = createFileRoute("/complete")({
  head: () => ({
    meta: [
      { title: "Complete Your Application | Entrepreneur Awards" },
      {
        name: "description",
        content:
          "Pay for your paid categories to complete your entry for the 2026 Entrepreneur Awards.",
      },
      { name: "twitter:description", content: "Pay for your paid categories to complete your entry for the 2026 Entrepreneur Awards." },
      {
        property: "og:title",
        content: "Complete Your Application | Entrepreneur Awards",
      },
      {
        property: "og:description",
        content:
          "Pay for your paid categories to complete your entry for the 2026 Entrepreneur Awards.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
    // Fetch Stripe.js while the page itself is still loading; the checkout picks it up from the cache.
    links: [{ rel: "preload", as: "script", href: STRIPE_JS_URL }],
  }),
  component: CompletePage,
});

function readSavedEntry(): SavedEntry | null {
  try {
    const raw = sessionStorage.getItem(SAVED_ENTRY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedEntry>;
    if (typeof parsed.email !== "string" || !Array.isArray(parsed.categories)) return null;
    const categories = parsed.categories.filter((c): c is string => typeof c === "string");
    return { firstName: String(parsed.firstName ?? ""), email: parsed.email, categories, paidCount: paidCount(categories) };
  } catch {
    return null;
  }
}

function CompletePage() {
  // Storage is browser-only, so read after hydration.
  const [entry, setEntry] = useState<SavedEntry | null | undefined>(undefined);
  useEffect(() => setEntry(readSavedEntry()), []);

  const missing = entry === null || (entry !== undefined && entry.paidCount === 0);
  // Only paid categories have a price row; the total and the checkout are built from the same count.
  const ordered = entry ? orderCategories(entry.categories).filter((c) => !c.free) : [];
  const total = entry ? amountDue(entry.paidCount) : "";

  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <SiteNav hideCategoriesLink />

      <main className={`mx-auto max-w-3xl px-6 py-16 md:py-24${missing ? "" : " lg:max-w-[65rem]"}`}>
        <div className={missing ? "text-center" : "text-center lg:text-left"}>
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            Complete your application
          </h1>
          {missing ? (
            <>
              <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground md:text-lg">
                We couldn't find your entry in this browser. Use the payment link in your email, or start your entry again.
              </p>
              <Button asChild size="lg" className="mt-8">
                <a href="/#submit">Start your entry</a>
              </Button>
            </>
          ) : (
            entry && <p className="mx-auto mt-4 max-w-xl text-base lg:mx-0 text-muted-foreground md:text-lg">
              Thanks, {entry.firstName}. Your entry is saved. Pay below to send it to the panel.
            </p>
          )}
        </div>

        {!missing && (
          // Each card is rendered once and placed by grid area, so phones get entry, payment, covers without a second checkout.
          <div className="mt-10 grid grid-cols-1 gap-8 [grid-template-areas:'entry'_'payment'_'covers'] lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:grid-rows-[auto_1fr] lg:[grid-template-areas:'entry_payment'_'covers_payment']">
            <div className="min-w-0 self-start rounded-2xl border border-border bg-secondary/30 p-6 [grid-area:covers] text-sm leading-relaxed text-muted-foreground md:p-8">
              <div className="flex items-start gap-4">
                <div className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <FileCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-foreground">What the fee covers</p>
                  <p className="mt-1">
                    The fee for each category covers review and administration. There is no separate shortlist fee. Every completed entry is assessed against the three published criteria, with a decision within five business days. Payment does not guarantee selection.
                  </p>
                </div>
              </div>
            </div>

            <section aria-labelledby="entry-heading" className="min-w-0 rounded-2xl border border-border bg-card p-6 [grid-area:entry] md:p-10">
              <h2 id="entry-heading" className="flex items-center gap-2 text-sm font-medium text-foreground">
                <ReceiptText className="h-4 w-4" aria-hidden="true" />
                Your entry
              </h2>
              {entry ? (
                <>
                  <ul className="mt-2 divide-y divide-border">
                    {ordered.map((c) => (
                      <li key={c.value} className="flex items-baseline justify-between gap-4 py-3 text-base">
                        <span>{homeEntryCategoryName(c.value)}</span>
                        <span className="font-medium">US$129.90</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 border-t border-border pt-4 text-right text-lg font-semibold">Total: US${total}</p>
                </>
              ) : (
                <div className="h-40" aria-hidden="true" />
              )}
            </section>

            {entry && (
              <EntryCheckout
                entry={entry}
                className="min-w-0 [grid-area:payment]"
                fallback={
                  <Button asChild size="lg" className="mt-4 w-full">
                    <a href={checkoutUrl(entry.paidCount, entry.email)}>Pay US${total}</a>
                  </Button>
                }
              />
            )}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
