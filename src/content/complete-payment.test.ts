import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { completePaymentDestination } from "./complete-payment";
import { PAYMENT_LINKS } from "./entry-categories";

describe("complete payment destination", () => {
  it("takes mock payments straight to thank-you", () => {
    assert.equal(completePaymentDestination(true, 2, "mock@example.com"), "/thank-you");
  });

  it("keeps real payments on the existing Stripe link with the email", () => {
    assert.equal(completePaymentDestination(false, 2, "entry@example.com"), `${PAYMENT_LINKS[2]}?prefilled_email=entry%40example.com`);
  });
});