import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkoutQuantity, checkoutSite } from "./checkout-host";

describe("checkout address and quantity rules", () => {
  it("uses live keys only on the two public addresses", () => {
    assert.equal(checkoutSite("www.entrepreneurawards.co"), "live");
    assert.equal(checkoutSite("EntrepreneurAwards.co"), "live");
    assert.equal(checkoutSite("payments.entrepreneurawards.co"), null);
    assert.equal(checkoutSite("www.entrepreneurawards.co.evil.com"), null);
  });
  it("uses test mode on Lovable preview addresses", () => {
    assert.equal(checkoutSite("id-preview--ff0de7d7-ca53-4497-ba07-4211a29727f7.lovable.app"), "preview");
    assert.equal(checkoutSite("id-preview-6--ff0de7d7-ca53-4497-ba07-4211a29727f7.lovable.app"), "preview");
    assert.equal(checkoutSite("preview--codestar-setup-swift.lovable.app"), "preview");
    assert.equal(checkoutSite("project--ff0de7d7-ca53-4497-ba07-4211a29727f7-dev.lovable.app"), "preview");
    assert.equal(checkoutSite("ff0de7d7-ca53-4497-ba07-4211a29727f7.lovableproject.com"), "preview");
  });
  it("creates no session on any other address", () => {
    assert.equal(checkoutSite("codestar-setup-swift.lovable.app"), null);
    assert.equal(checkoutSite("project--ff0de7d7-ca53-4497-ba07-4211a29727f7.lovable.app"), null);
    assert.equal(checkoutSite("example.com"), null);
    assert.equal(checkoutSite("localhost"), null);
    assert.equal(checkoutSite("localhost", true), "preview");
  });
  it("works out the quantity from the form's own category list", () => {
    const allowed = ["high-growth-founder", "innovator", "employer-of-choice", "impact-leader"];
    assert.deepEqual(checkoutQuantity(["innovator", "high-growth-founder", "innovator"], allowed), { values: ["high-growth-founder", "innovator"], quantity: 2 });
    assert.equal(checkoutQuantity(allowed, allowed)?.quantity, 4);
    assert.equal(checkoutQuantity([], allowed), null);
    assert.equal(checkoutQuantity(["innovator", "emerging-founder"], allowed), null);
    assert.equal(checkoutQuantity(["turnaround-leader"], allowed), null);
  });
});
