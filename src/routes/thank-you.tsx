import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import markAsset from "@/assets/ea-mark.png.asset.json";
import { WinnerSeal } from "@/components/winner-seal";
import { SAVED_ENTRY_KEY } from "@/content/entry-categories";
import { HOME_ENTRY_CATEGORIES } from "@/content/home-entry";
import { quickFactNotes } from "@/content/quick-facts";
import { CATEGORY_REVIEW, joinCategoryNames, readThankYouEntry, type ThankYouEntry } from "@/content/entry-thank-you";
import "@/components/entry-thank-you.css";

export const Route = createFileRoute("/thank-you")({
  head: () => ({
    meta: [
      { title: "Thank you | Entrepreneur Awards" },
      { name: "description", content: "Your Entrepreneur Awards entry is received. We'll reply within five business days, whether you're selected or not." },
      { property: "og:title", content: "Thank you | Entrepreneur Awards" },
      { property: "og:description", content: "Your Entrepreneur Awards entry is received. We'll reply within five business days, whether you're selected or not." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ThankYouPage,
});

function ThankYouPage() {
  const [entry, setEntry] = useState<ThankYouEntry | null>(null);
  useEffect(() => {
    try { setEntry(readThankYouEntry(sessionStorage.getItem(SAVED_ENTRY_KEY))); } catch { /* A direct visit still shows the general confirmation. */ }
  }, []);
  const categories = HOME_ENTRY_CATEGORIES.filter((category) => entry?.categories.includes(category.value));
  const single = categories.length === 1;
  const notes = entry ? quickFactNotes(entry.quickFacts, categories.map((category) => category.id)) : [];

  return <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <img
              src={markAsset.url}
              alt="Entrepreneur Awards mark"
              className="h-7 w-7 shrink-0 object-contain"
            />

            Entrepreneur Awards
          </Link>
        </div>
      </header>

      <main className="entry-thank-you-main">
        <div className="entry-thank-you-intro">
          <span className="entry-thank-you-tick"><Check size={24} aria-hidden="true" /></span>
          <h1>Thank you{entry?.firstName ? `, ${entry.firstName}` : ""}.</h1>
          <p>{entry ? <>
            Your entry is in for {joinCategoryNames(categories.map((category) => category.name))}.{" "}
            {entry.paidCount ? "Your payment went through, and Stripe has emailed your receipt." : "There's nothing to pay."}{" "}
            We'll reply within five business days with a decision for {single ? "your category" : "each category"}, whether you're selected or not.
          </> : <>We've received your entry. We'll reply within five business days, whether you're selected or not.</>}</p>
        </div>
        {entry && <section className="entry-thank-you-section" aria-labelledby="thank-you-categories">
          <h2 id="thank-you-categories">Your {single ? "category" : "categories"}</h2>
          <div className="entry-thank-you-cards">{categories.map((category) => {
            const review = CATEGORY_REVIEW[category.id];
            const title = category.id === "impact" ? (entry.impactTitle || category.title) : category.title;
            const sealTitle = category.id === "impact" && entry.impactTitle ? entry.impactTitle.replace(" Award", "") : review.shortTitle;
            return <article className="entry-thank-you-card" key={category.id}>
              <div className="entry-thank-you-seal" role="img" aria-label={`Entrepreneur Awards, ${sealTitle}, 2026`}>
                <WinnerSeal size={140} showLabel={false} showYear={false} />
                <span className="entry-thank-you-seal-title" aria-hidden="true">{sealTitle}</span>
                <span className="entry-thank-you-seal-year" aria-hidden="true">2026</span>
              </div>
              <div>
                <h3>{category.name}</h3>
                <p className="entry-thank-you-title">Your title if selected: {title}</p>
                {notes.filter((note) => note.category === category.id).map((note) => <p className="entry-thank-you-notice" key={note.text}>{note.text} We'll still read your entry and tell you in our reply.</p>)}
                <h4>What the panel looks at</h4><p>{review.looksAt}</p>
                <h4>What would help (optional)</h4><p>{review.wouldHelp}</p>
              </div>
            </article>;
          })}</div>
        </section>}
        <section className="entry-thank-you-section" aria-labelledby="thank-you-next">
          <h2 id="thank-you-next">What happens next</h2>
          <dl className="entry-thank-you-timeline">
            <div><dt>Today</dt><dd><strong>Entry received.</strong>Your answers are saved and your entry is with the panel.</dd></div>
            <div><dt>Within five business days</dt><dd><strong>{single || !entry ? "A decision." : "A decision for each category."}</strong>By email, whether you are selected or not.</dd></div>
            <div><dt>If you are selected</dt><dd><strong>Your winner files.</strong>{single ? "A seal, badge and graphics made with the title you won." : "A seal, badge and graphics for each category you win, made with that title."}</dd></div>
          </dl>
        </section>
        <p className="entry-thank-you-contact">Have a link that shows any of this? It's optional, but you can send it to <a href="mailto:hello@entrepreneurawards.co">hello@entrepreneurawards.co</a>.</p>
      </main>
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-center text-xs text-muted-foreground">
            © 2026 Entrepreneur Awards. All rights reserved.
          </p>
        </div>
      </footer>
    </div>;
}
