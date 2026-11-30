import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  emptyHomeEntryProgress,
  HOME_ENTRY_CATEGORIES,
  HOME_ENTRY_PROGRESS_KEY,
  homeEntryCategoryName,
  homeEntrySubmission,
  restoreHomeEntryProgress,
  validateHomeEntryStep,
} from "./home-entry";

function completeProgress() {
  const progress = emptyHomeEntryProgress();
  progress.details = {
    firstName: "Test",
    lastName: "Entrant",
    email: "test@example.com",
    company: "Example Co",
    profile: "example.com",
    industry: "Technology and software",
  };
  progress.quickFacts = { trading: "2 to 3 years", team: "5 to 19", revenue: "About the same", evidence: ["Online reviews"], payingCustomers: "Yes", retention: "2 to 5 years", innovationUse: "A few", impactMeasurement: "Our own tracking" };
  return progress;
}

describe("homepage three-step entry", () => {
  it("offers exactly five display categories with unchanged HubSpot values", () => {
    assert.deepEqual(HOME_ENTRY_CATEGORIES.map((category) => category.name), ["Business Growth", "Innovation", "Workplace Culture", "Social or Environmental Impact", "New Business"]);
    assert.deepEqual(HOME_ENTRY_CATEGORIES.map((category) => category.value), ["high-growth-founder", "innovator", "employer-of-choice", "impact-leader", "emerging-founder"]);
    assert.equal(HOME_ENTRY_CATEGORIES.find((category) => category.id === "workplace")?.title, "Workplace Culture Award");
    assert.equal(HOME_ENTRY_PROGRESS_KEY, "ea-final-entry-v3");
  });

  it("requires an impact title before leaving the category step", () => {
    const progress = completeProgress();
    progress.selected = ["impact"];
    assert.equal(validateHomeEntryStep(progress, 1)["impactTitle"], "Choose the title that fits your result.");
    progress.impactTitle = "Social Impact Award";
    assert.deepEqual(validateHomeEntryStep(progress, 1), {});
  });

  it("requires the existing details before leaving step one", () => {
    const progress = emptyHomeEntryProgress();
    assert.deepEqual(Object.keys(validateHomeEntryStep(progress, 0)), ["firstName", "lastName", "email", "profile", "industry"]);
    const complete = completeProgress();
    complete.details.company = "";
    assert.deepEqual(validateHomeEntryStep(complete, 0), {});
    complete.details.email = "invalid";
    complete.details.profile = "has spaces.com";
    assert.deepEqual(Object.keys(validateHomeEntryStep(complete, 0)), ["email", "profile"]);
  });

  it("requires at least one category on step two", () => {
    const progress = completeProgress();
    assert.deepEqual(validateHomeEntryStep(progress, 1), { categories: "Select a category to continue." });
    progress.selected = ["new"];
    assert.deepEqual(validateHomeEntryStep(progress, 1), {});
  });

  it("requires all four quick facts and only the selected category answers", () => {
    const progress = emptyHomeEntryProgress();
    assert.deepEqual(Object.keys(validateHomeEntryStep(progress, 2)), ["trading", "team", "revenue", "evidence"]);
    const complete = completeProgress();
    complete.selected = ["growth"];
    complete.quickFacts.payingCustomers = "";
    assert.deepEqual(validateHomeEntryStep(complete, 2), {});
    complete.selected = ["new"];
    assert.deepEqual(validateHomeEntryStep(complete, 2), { payingCustomers: "Choose an answer to continue." });
  });

  it("sends existing fields without scores or new quick-facts fields", () => {
    const progress = completeProgress();
    progress.selected = ["new", "workplace", "growth"];
    const submission = homeEntrySubmission(progress);
    const fields = Object.fromEntries(submission.fields.map(({ name, value }) => [name, value]));
    assert.equal(fields["ea_categories"], "high-growth-founder;employer-of-choice;emerging-founder");
    assert.equal(fields["ea_categories_text"], "Business Growth, Workplace Culture, New Business");
    assert.equal("ea_score_originality" in fields, false);
    assert.equal("ea_score_traction" in fields, false);
    assert.equal("ea_score_standout" in fields, false);
    assert.equal(fields["ea_payment_status"], "Awaiting payment");
    assert.equal(fields["ea_amount_due"], "259.80");
    assert.equal(fields["linkedin_or_profile_url"], "https://example.com");
    assert.equal(submission.destination, "/complete");
    for (const name of ["what_do_you_do", "standout_achievement", "why_exceptional", "ea_category_answers", "ea_answer_high_growth_founder", "ea_answer_employer_of_choice", "ea_answer_emerging_founder"]) {
      assert.equal(name in fields, false, `${name} must not be sent`);
    }
  });

  it("sends only the selected impact title in its answer field", () => {
    const progress = completeProgress();
    progress.selected = ["impact"];
    progress.impactTitle = "Environmental Impact Award";
    const fields = Object.fromEntries(homeEntrySubmission(progress).fields.map(({ name, value }) => [name, value]));
    assert.equal(fields["ea_answer_impact_leader"], "Environmental Impact Award");
  });

  it("routes New Business-only entries to thank-you without payment status", () => {
    const progress = completeProgress();
    progress.selected = ["new"];
    const submission = homeEntrySubmission(progress);
    const fields = Object.fromEntries(submission.fields.map(({ name, value }) => [name, value]));
    assert.equal(fields["ea_categories_text"], "New Business");
    assert.equal(fields["ea_entry_type"], "free_only");
    assert.equal("ea_payment_status" in fields, false);
    assert.equal("ea_amount_due_text" in fields, false);
    assert.equal(submission.destination, "/thank-you");
  });

  it("restores quick facts and removes retired categories from saved progress", () => {
    const progress = completeProgress();
    progress.step = 9;
    progress.selected = ["growth"];
    const raw = JSON.stringify({ ...progress, selected: ["turnaround", "workplace"] });
    const restored = restoreHomeEntryProgress(raw);
    assert.ok(restored);
    assert.equal(restored.step, 2);
    assert.deepEqual(restored.selected, ["workplace"]);
    assert.deepEqual(restored.quickFacts, progress.quickFacts);
  });

  it("uses the new category names on the payment page", () => {
    assert.equal(homeEntryCategoryName("high-growth-founder"), "Business Growth");
    assert.equal(homeEntryCategoryName("innovator"), "Innovation");
    assert.equal(homeEntryCategoryName("employer-of-choice"), "Workplace Culture");
    assert.equal(homeEntryCategoryName("impact-leader"), "Social or Environmental Impact");
    assert.equal(homeEntryCategoryName("emerging-founder"), "New Business");
  });
});
