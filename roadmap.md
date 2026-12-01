# Roadmap

## Current
- [x] Remove the three retired homepage category questions and saved answers; 54 tests pass, desktop and phone universal-only submissions and phone New Business submission verified, impact title preserved, no sideways scrolling, console errors or preview HubSpot submissions.
- [x] Prevent the generic thank-you confirmation from flashing before saved entry details load; mock Pay, reload and missing-entry visits verified at 1111px and 390px, five tests pass, no console errors.
- [x] Rebuild /complete as a two-column payment layout with progress row, entry summary, preview-only mock checkout and record cards, and reduce /thank-you category cards to seal, name and title; 108 tests pass, desktop, 390px and 360px layouts, live-address mock hiding and payment link with email verified, no console errors. No payment made; prices, payment links, webhook and HubSpot unchanged.
- [x] Replace homepage scores with quick facts and rebuild saved-entry thank-you variants; 97 tests pass, paid/free preview journeys send no HubSpot requests, all required answers and notes verified, saved progress/keyboard/reduced-motion/160-character limit checked, 360px and 390px layouts fit with no console errors. No live payment made; /complete, /homepage-v2, prices and payment links unchanged.
- [x] Update the official homepage record to three statistics, stable trailing plus and stacked phone layout; five tests and five viewport checks pass, no console errors, and /homepage-v2 is unchanged.
- [x] Reorder only the homepage entry steps to About you, Categories and Score yourself; specified homepage/FAQ copy updated, 28 tests passed, earlier-step error routing and real paid/free submissions verified, phone steps fit and console has no errors. No payment made; /complete, /homepage-v2, submission fields and payment links unchanged.
- [x] Apply the uploaded three-step entry flow to `/` and `/complete`, including score fields, new display names and specified homepage/FAQ copy; 65 tests pass, real paid/free test submissions were accepted without charging, phone/desktop flows and payment handoff verified, and `/homepage-v2` plus `src/pages/ea-home` remain unchanged.
- [x] Replace the inactive v2 mock and official homepage form with the final working four-step form; 29 tests pass, laptop/phone steps verified, real paid/free test submissions accepted and correct checkout reached without charging.
- [x] Swap homepage presentations; desktop and phone sections, images, sizing, indexing and entry links verified; 26 form tests pass.
- [x] Confirm the real entry form remains official at /; real test submission accepted and payment summary/checkout link verified without charging; 26 tests pass.
- [x] Move homepage v2 criteria into the four-step section; laptop anchor, phone columns, entry link and unchanged unrelated sections/live homepage verified at 1366px and 390px.
- [x] Apply laptop-only section and form sizing, paired profile/industry fields, desktop sticky total and short descriptions; first-screen and live-homepage baselines preserved, seven viewport journeys and 11 tests pass.
- [x] Compact /homepage-v2 sizing, polish its navy section, and apply the specified test-form spacing, descriptions and sticky footer; 11 tests, paid/free laptop and phone journeys, six viewport sizing checks and unchanged live homepage verified.
- [x] Match /homepage-v2 to the current homepage presentation, preserving its isolated test form and requested category/price/navigation differences; matching photographs/framing/styles verified at 1111px and 390px, paid/free test journeys and 11 tests pass.
- [x] Complete the missing attachment details in the /homepage-v2 test form only; 11 tests and paid/free laptop/phone journeys pass without entry submissions or payments.
- [x] Replace only /homepage-v2's entry section with the disconnected four-step visual test, browser-only progress and test confirmation.
- [x] Test selection totals, validation, answer restoration, review, free and paid confirmations, and phone layout without sending entries or payments.
- [x] Rebuild Categories to the supplied seven-section mock and replace all sample images; keep live forms and payments unchanged.
- [x] Pass 15 mock/live-fee tests and verify 1440, 1024, 768, 390 and 360px layouts, loaded images, entry links, navigation, six-image cycling, hover pause and reduced motion.
- [x] Save the seven corrected hero images with their uploaded filenames and remove all older files from that folder; leave page code unchanged.
- [x] Replace the Awards mock with Categories and fees, preserve live forms/payments, and redirect the old address.
- [x] Verify category prices, links, seven sample files, animated hero and mobile layout.
- [x] Add the visual-only Awards and fees page and first navigation item, without changing existing forms or payments.
- [x] Pass 17 mock/live-fee tests; check seven desktop/mobile widths, loaded photographs, section jumps, mobile menu, winner article and links to the unchanged entry form.
- [x] Make entry-fee wording consistent on both homepages, FAQ and the existing payment page, preserving checkout and later offers.
- [x] Test the fee rules and check updated wording on desktop and mobile; existing Stripe button confirms US$129.90. No live application or payment submitted for this copy-only change.
- [x] Restore the specified homepage colour and contrast.
- [x] Match Criteria and FAQ headers to the Winners trophy header and restyle FAQ topics.
- [x] Check 37 public pages at 1440, 1024, 768 and 390px, preserving unrelated content. Existing internal comparison page has 2px mobile overflow; left unchanged under the instruction to change nothing else. Token-only resources lack a supplied valid token and were not checked.

## Done
- [x] Create `/your-award` page from the free portion of `/pricing`
- [x] Redirect `/salespage` to `/your-award`
- [x] Verify responsive layout and downloads at 390px / 768px / 1440px

## Pending
- [x] Apply the uploaded instructions to `/winner-feature-v2` only and verify the article overlay, personalization, logos, checkout links and mobile layout.
