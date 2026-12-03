import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { STRIPE_JS_URL } from "./stripe-js-url";

describe("STRIPE_JS_URL", () => {
  it("matches the address the installed Stripe loader uses, so the preload is not wasted", () => {
    const require = createRequire(import.meta.url);
    // The package entry only re-exports, so read the bundled loader that holds the address.
    const source = readFileSync(join(dirname(require.resolve("@stripe/stripe-js/package.json")), "dist/pure.mjs"), "utf8");
    const train = /RELEASE_TRAIN = '([a-z0-9]+)'/.exec(source)?.[1];
    assert.equal(STRIPE_JS_URL, `https://js.stripe.com/${train}/stripe.js`);
  });
});
