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
- Keep homepage presentations independent; / uses HomeEntryForm for its three-step details, category and score flow (two 1 to 5 scores plus a written standout answer, paid categories only), while /homepage-v2 uses FinalEntryForm with the shared EntryWizard. Both retain the existing HubSpot/Stripe contracts, and TestEntryForm remains a disconnected wrapper with separate storage so demo entries cannot be submitted.
- Keep compact-presentation sizing behind its own root class and requested viewport ranges, regardless of which homepage serves it, so shared sections and first-screen rules do not inherit later section sizing treatments.
- /homepage-v2 renders the self-contained EaHome page with FinalEntryForm in its portal; preserve the supplied markup, motion and stylesheet verbatim. / keeps the previous homepage presentation with its own HomeEntryForm so changes to the comparison page cannot alter the live entry flow.
- /complete pays through Stripe embedded checkout created by a server function over plain fetch with a pinned Stripe-Version; the server derives quantity from the form's category list and picks live or test keys from the request address (`src/lib/checkout-host.ts`), so the browser never supplies an amount or a key. The payment-link button stays as the fallback so payments never stop.
- The Stripe webhook recognises embedded sessions only by metadata the server set (source and paid_count); payment-link, extras and refund handling stay separate.
- /complete renders each card once and orders them with CSS grid areas (one embedded checkout per page); Stripe.js starts loading alongside the session request, and `src/lib/stripe-js-url.ts` holds its address with a test tying it to the installed `@stripe/stripe-js`, so the head preload never goes stale.
