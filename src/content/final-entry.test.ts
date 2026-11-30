import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { finalEntrySubmission } from "./final-entry";
import { emptyTestProgress } from "./test-entry";

describe("final entry submission", () => {
  it("sends final category names in card order with a matching paid total", () => {
    const progress = emptyTestProgress();
    progress.selected = ["new", "innovation", "growth"];
    const submission = finalEntrySubmission(progress);
    const fields = Object.fromEntries(submission.fields.map(({ name, value }) => [name, value]));
    assert.equal(fields["ea_categories_text"], "Business Growth, Innovation, New Business");
    assert.equal(fields["ea_categories"], "high-growth-founder;innovator;emerging-founder");
    assert.equal(fields["ea_paid_categories"], "2");
    assert.equal(fields["ea_amount_due"], "259.80");
    assert.equal(fields["ea_amount_due_text"], "US$259.80");
    assert.equal(fields["ea_payment_status"], "Awaiting payment");
    assert.ok(submission.checkout.includes("6oU5kDfx32367360MQ8so0o"));
  });
  it("submits New Business without payment fields or checkout", () => {
    const progress = emptyTestProgress();
    progress.selected = ["new"];
    const submission = finalEntrySubmission(progress);
    const fields = Object.fromEntries(submission.fields.map(({ name, value }) => [name, value]));
    assert.equal(fields["ea_categories_text"], "New Business");
    assert.equal(fields["ea_paid_categories"], "0");
    assert.equal(fields["ea_amount_due"], "0");
    assert.equal("ea_amount_due_text" in fields, false);
    assert.equal("ea_payment_status" in fields, false);
    assert.equal(submission.checkout, "");
  });
  it("preserves the chosen impact title and normalizes profile addresses", () => {
    const progress = emptyTestProgress();
    progress.selected = ["impact"];
    progress.impactTitle = "Environmental Impact Award";
    progress.answers["impact"] = "Reduced waste by 40%.";
    progress.details.profile = " example.com ";
    const fields = Object.fromEntries(finalEntrySubmission(progress).fields.map(({ name, value }) => [name, value]));
    assert.equal(fields["linkedin_or_profile_url"], "https://example.com");
    assert.equal(fields["ea_answer_impact_leader"], "Environmental Impact Award: Reduced waste by 40%.");
    assert.equal(fields["ea_category_answers"], "Social or Environmental Impact (Environmental Impact Award): Reduced waste by 40%.");
  });
});