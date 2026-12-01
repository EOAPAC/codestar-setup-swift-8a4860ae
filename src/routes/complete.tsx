import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, FileCheck, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { WinnerSeal } from "@/components/winner-seal";
import { SAVED_ENTRY_KEY, amountDue } from "@/content/entry-categories";
import { completePaymentDestination } from "@/content/complete-payment";
import { entryCategories, readThankYouEntry, titleIfSelected, type ThankYouEntry } from "@/content/entry-thank-you";
import { HOME_ENTRY_STEPS } from "@/content/home-entry";
import { shouldSendHomeEntry } from "@/content/quick-facts";
import { AWARD_NUMBERS } from "@/lib/award-numbers";
import "@/components/complete-page.css";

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
  }),
  component: CompletePage,
});

const CONTACT_EMAIL = "hello@entrepreneurawards.co";
const STEP_COUNT = HOME_ENTRY_STEPS.length + 1;

function readSavedEntry(): ThankYouEntry | null {
  try {
    return readThankYouEntry(sessionStorage.getItem(SAVED_ENTRY_KEY));
  } catch {
    return null;
  }
}

function CompletePage() {
  // Storage and the address are browser-only, so read both after hydration.
  // The mock stays hidden until the address is known, so the live site never shows it.
  const [entry, setEntry] = useState<ThankYouEntry | null | undefined>(undefined);
  const [showMock, setShowMock] = useState(false);
  useEffect(() => {
    setEntry(readSavedEntry());
    setShowMock(!shouldSendHomeEntry(window.location.hostname));
  }, []);

  const missing = entry === null || (entry !== undefined && entry.paidCount === 0);

  return (
    <div className="complete-page min-h-screen bg-background font-sans text-foreground antialiased">
      <SiteNav hideCategoriesLink />

      <main className="complete-main">
        {missing ? (
          <div className="py-8 text-center">
            <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Complete your application</h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground md:text-lg">
              We couldn't find your entry in this browser. Use the payment link in your email, or start your entry again.
            </p>
            <Button asChild size="lg" className="mt-8">
              <a href="/#submit">Start your entry</a>
            </Button>
          </div>
        ) : (
          <>
            <ProgressRow />
            <div className="complete-intro">
              <h1>Complete your application</h1>
              {entry && <p>{entry.firstName ? `Thanks, ${entry.firstName}. ` : ""}Your entry is saved. Pay below to send it to the panel.</p>}
            </div>
            {entry ? <CompleteContent entry={entry} showMock={showMock} /> : <div className="h-96" aria-hidden="true" />}
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

function ProgressRow() {
  return (
    <>
      <ol className="complete-steps" aria-label="Application progress">
        {HOME_ENTRY_STEPS.map((step) => (
          <li key={step}>
            <span className="complete-step-tick"><Check size={12} strokeWidth={3} aria-hidden="true" /></span>
            {step}
            <span className="sr-only"> (done)</span>
          </li>
        ))}
        <li className="complete-step-current" aria-current="step">
          <span className="complete-step-number" aria-hidden="true">{STEP_COUNT}</span>
          Payment
        </li>
      </ol>
      <div className="complete-steps-phone">
        <p>Step {STEP_COUNT} of {STEP_COUNT}: payment</p>
        <div className="complete-steps-bar" aria-hidden="true">
          {Array.from({ length: STEP_COUNT }, (_, index) => <span key={index} />)}
        </div>
      </div>
    </>
  );
}

function CompleteContent({ entry, showMock }: { entry: ThankYouEntry; showMock: boolean }) {
  const categories = entryCategories(entry);
  const single = categories.length === 1;
  const total = `US$${amountDue(entry.paidCount)}`;
  const fee = `US$${amountDue(1)}`;
  const name = [entry.firstName, entry.lastName].filter(Boolean).join(" ");
  const rows = [["Name", name], ["Business", entry.company ?? ""], ["Email", entry.email]].filter(([, value]) => value);
  const payButton = (
    <Button asChild size="lg" className="w-full">
      <a href={completePaymentDestination(showMock, entry.paidCount, entry.email)}>Pay {total}</a>
    </Button>
  );

  return (
    <>
      <div className="complete-columns">
        <div className="complete-column-main">
          <section className="complete-card complete-payment" aria-labelledby="complete-payment-heading">
            <div className="complete-payment-head">
              <h2 id="complete-payment-heading"><Lock size={16} aria-hidden="true" />Payment</h2>
              <span>Secured by Stripe</span>
            </div>
            {showMock ? (
              <div className="complete-mock">
                <p className="complete-mock-note">Stripe's checkout will load here. This is a mock.</p>
                <div className="complete-mock-express">Express checkout: Apple Pay, Google Pay or Link</div>
                <p className="complete-mock-divider"><span>Or pay with card</span></p>
                <div className="complete-mock-field">
                  <label htmlFor="mock-email">Email</label>
                  <input id="mock-email" type="email" value={entry.email} disabled readOnly />
                </div>
                <div className="complete-mock-field">
                  <label htmlFor="mock-card">Card information</label>
                  <input id="mock-card" type="text" placeholder="1234 1234 1234 1234" disabled />
                  <div className="complete-mock-pair">
                    <input type="text" placeholder="MM / YY" aria-label="Expiry date" disabled />
                    <input type="text" placeholder="CVC" aria-label="Security code" disabled />
                  </div>
                </div>
                <div className="complete-mock-field">
                  <label htmlFor="mock-name">Cardholder name</label>
                  <input id="mock-name" type="text" disabled />
                </div>
                <div className="complete-mock-field">
                  <label htmlFor="mock-country">Country or region</label>
                  <input id="mock-country" type="text" disabled />
                </div>
                {payButton}
              </div>
            ) : payButton}
            <p className="complete-payment-note">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Stripe processes the payment, so we never see your card details. Stripe emails your receipt.</span>
            </p>
            <p className="complete-payment-terms">
              Your entry is covered by our <a href="/terms-and-conditions">Terms and Conditions</a>.
            </p>
          </section>

          <section className="complete-card complete-after" aria-labelledby="complete-after-heading">
            <h2 id="complete-after-heading">After you pay</h2>
            <dl>
              <div><dt>Straight away</dt><dd><strong>Your entry goes to the panel.</strong>You land on your confirmation page, and Stripe emails your receipt.</dd></div>
              <div><dt>Within five business days</dt><dd><strong>{single ? "A decision." : "A decision for each category."}</strong>By email, whether you're selected or not.</dd></div>
              <div><dt>If you're selected</dt><dd><strong>Your winner files.</strong>{single ? "A seal, badge and graphics made with the title you won." : "A seal, badge and graphics for each category you win, made with that title."}</dd></div>
            </dl>
          </section>
        </div>

        <div className="complete-column-side">
          <section className="complete-card complete-entry" aria-labelledby="complete-entry-heading">
            <h2 id="complete-entry-heading">Your entry</h2>
            <dl className="complete-entry-details">
              {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <ul className="complete-entry-categories">
              {categories.map((category) => {
                const free = category.id === "new";
                return (
                  <li key={category.id}>
                    <span className="complete-seal"><WinnerSeal size={40} showLabel={false} showYear={false} /></span>
                    <span className="complete-entry-category">
                      <strong>{category.name}</strong>
                      <span>Title if selected: {titleIfSelected(category, entry.impactTitle)}</span>
                    </span>
                    <span className="complete-entry-price">{free ? "Free" : fee}</span>
                  </li>
                );
              })}
            </ul>
            <p className="complete-entry-total"><span>Total</span><strong>{total}</strong></p>
            <p className="complete-entry-fee-note">One fee per category.</p>
          </section>

          <section className="complete-covers rounded-2xl border border-border bg-secondary/30 p-6 text-sm leading-relaxed text-muted-foreground">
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
          </section>
        </div>
      </div>

      <section className="complete-record" aria-labelledby="complete-record-heading">
        <h2 id="complete-record-heading">The record so far.</h2>
        <dl>
          {AWARD_NUMBERS.map((stat) => (
            <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}{stat.suffix}</dd></div>
          ))}
        </dl>
      </section>

      <p className="complete-contact">Questions before you pay? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
    </>
  );
}
