<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The Winner's Feature preview and article overlay read the existing `FEATURES` data directly; keep this page's presentation local so other winner and offer pages remain unchanged.
- The Categories page uses isolated mock category data and scoped styling; its displayed prices and eligibility must never configure live forms or checkout. Redirect /awards permanently to /categories to preserve the old public URL.
- Categories sample image sources live in the browser-safe mock content module; the hero preloads and cycles client-side with hover pause and reduced-motion support to stay SSR-safe.
- Entry-fee presentation reads the browser-safe `src/content/entry-fees.ts` values so homepage, FAQ and payment-page amounts stay consistent without altering checkout configuration.
- Business-name personalization uses a browser-safe helper with tests for sanitization and placeholder replacement so URL input never becomes markup.
- Keep homepage statistics in a dedicated browser-safe component with scoped styles and tested data/counting logic so its animation does not alter other page sections.
- Scope colour-restoration styles to homepage, Criteria and FAQ classes; their trophy headers reuse the Winners asset without changing the directory or shared CTA presentation.
- Keep homepage presentations independent; / uses HomeEntryForm for its three-step details, category and quick-facts flow, while /homepage-v2 uses FinalEntryForm with the shared EntryWizard. Both retain the existing HubSpot/Stripe contracts (homepage quick facts stay browser-only; its HubSpot sends run only on the production domain), and TestEntryForm remains a disconnected wrapper with separate storage so demo entries cannot be submitted.
- Keep compact-presentation sizing behind its own root class and requested viewport ranges, regardless of which homepage serves it, so shared sections and first-screen rules do not inherit later section sizing treatments.
- /homepage-v2 renders the self-contained EaHome page with FinalEntryForm in its portal; preserve the supplied markup, motion and stylesheet verbatim. / keeps the previous homepage presentation with its own HomeEntryForm so changes to the comparison page cannot alter the live entry flow.

- Quick-facts options, the criteria self-assessment (1-to-5 scores plus a written standout achievement; saved with the entry, not sent to HubSpot), validation, the optional panel-note length limit and non-blocking eligibility notes live in a browser-safe content module shared by the homepage and saved-entry thank-you page to keep answers and explanations consistent.
- /complete and /thank-you read the saved entry through the shared browser-safe thank-you content helpers (category order, title if selected) and /complete reads the homepage statistics data, so both pages and the homepage stay in step; the mock checkout on /complete renders only off the production domain, decided after hydration so the live site never shows it.
- Keep /complete payment destinations in the browser-safe complete-payment helper: mock checkout goes directly to /thank-you without payment or external writes, while live checkout retains the existing Stripe URL.
- Keep /thank-you storage loading distinct from a missing entry so the generic confirmation never flashes before saved entry details load.
