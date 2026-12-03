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
    industryOther: "",
  };
  progress.scores = { originality: 2, traction: 4 };
  progress.standout = "We signed our first national customer while the team was three people.";
  return progress;
}

describe("homepage three-step entry", () => {
  it("offers exactly four display categories, without New Business with unchanged HubSpot values", () => {
    assert.deepEqual(HOME_ENTRY_CATEGORIES.map((category) => category.name), ["Business Growth", "Innovation", "Workplace Culture", "Social or Environmental Impact"]);
    assert.deepEqual(HOME_ENTRY_CATEGORIES.map((category) => category.value), ["high-growth-founder", "innovator", "employer-of-choice", "impact-leader"]);
    assert.equal(HOME_ENTRY_CATEGORIES.find((category) => category.id === "workplace")?.title, "Workplace Culture Award");
    assert.equal(HOME_ENTRY_PROGRESS_KEY, "ea-final-entry-v2");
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

  it("requires a typed industry only while Other is chosen, and sends it in ea_industry_other", () => {
    const progress = completeProgress();
    progress.selected = ["innovation"];
    const value = (name: string) => homeEntrySubmission(progress).fields.find((field) => field.name === name)?.value;
    assert.equal(value("ea_industry_other"), undefined);

    progress.details.industry = "Other";
    assert.deepEqual(validateHomeEntryStep(progress, 0), { industryOther: "Enter your industry." });
    progress.details.industryOther = "   ";
    assert.deepEqual(validateHomeEntryStep(progress, 0), { industryOther: "Enter your industry." });
    progress.details.industryOther = " Veterinary clinics ";
    assert.deepEqual(validateHomeEntryStep(progress, 0), {});
    assert.equal(value("ea_industry"), "other");
    assert.equal(value("ea_industry_other"), "Veterinary clinics");
    assert.equal(restoreHomeEntryProgress(JSON.stringify(progress))?.details.industryOther, " Veterinary clinics ");

    // A leftover typed industry never travels with another industry.
    progress.details.industry = "Technology and software";
    assert.equal(value("ea_industry_other"), undefined);
    assert.equal(restoreHomeEntryProgress(JSON.stringify(progress))?.details.industryOther, "");
  });

  it("requires at least one category on step two", () => {
    const progress = completeProgress();
    assert.deepEqual(validateHomeEntryStep(progress, 1), { categories: "Select a category to continue." });
    progress.selected = ["innovation"];
    assert.deepEqual(validateHomeEntryStep(progress, 1), {});
  });

  it("requires a 1 to 5 score for Originality and Traction and a written standout answer", () => {
    const progress = completeProgress();
    progress.scores = { originality: 0, traction: 4 };
    progress.standout = "   ";
    assert.deepEqual(validateHomeEntryStep(progress, 2), { originality: "Choose a score to continue.", standout: "Add a few sentences to continue." });
    progress.scores = { originality: 1, traction: 4 };
    progress.standout = "We rebuilt the product in six weeks.";
    assert.deepEqual(validateHomeEntryStep(progress, 2), {});
  });

  it("sends two scores and the written standout answer, without a standout score", () => {
    const progress = completeProgress();
    progress.selected = ["workplace", "growth"];
    const submission = homeEntrySubmission(progress);
    const fields = Object.fromEntries(submission.fields.map(({ name, value }) => [name, value]));
    assert.equal(fields["ea_categories"], "high-growth-founder;employer-of-choice");
    assert.equal(fields["ea_categories_text"], "Business Growth, Workplace Culture");
    assert.equal(fields["ea_score_originality"], "2");
    assert.equal(fields["ea_score_traction"], "4");
    assert.equal(fields["standout_achievement"], "We signed our first national customer while the team was three people.");
    assert.equal("ea_score_standout" in fields, false);
    assert.equal(submission.saved.paidCount, 2);
    assert.equal(fields["ea_payment_status"], "Awaiting payment");
    assert.equal(fields["ea_amount_due"], "259.80");
    assert.equal(fields["linkedin_or_profile_url"], "https://example.com");
    assert.equal(submission.destination, "/complete");
    for (const name of ["what_do_you_do", "why_exceptional", "ea_category_answers", "ea_answer_high_growth_founder", "ea_answer_employer_of_choice", "ea_answer_emerging_founder"]) {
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

  it("restores scores and removes retired categories from saved progress", () => {
    const progress = completeProgress();
    progress.step = 9;
    progress.selected = ["growth"];
    const raw = JSON.stringify({ ...progress, selected: ["turnaround", "workplace"] });
    const restored = restoreHomeEntryProgress(raw);
    assert.ok(restored);
    assert.equal(restored.step, 2);
    assert.deepEqual(restored.selected, ["workplace"]);
    assert.deepEqual(restored.scores, { originality: 2, traction: 4 });
    assert.equal(restored.standout, progress.standout);
    assert.equal(restoreHomeEntryProgress(JSON.stringify({ ...progress, standout: "x".repeat(1200) }))?.standout.length, 1000);
    assert.deepEqual(restoreHomeEntryProgress(JSON.stringify({ ...progress, selected: ["new"] }))?.selected, []);
  });

  it("uses the new category names on the payment page", () => {
    assert.equal(homeEntryCategoryName("high-growth-founder"), "Business Growth");
    assert.equal(homeEntryCategoryName("innovator"), "Innovation");
    assert.equal(homeEntryCategoryName("employer-of-choice"), "Workplace Culture");
    assert.equal(homeEntryCategoryName("impact-leader"), "Social or Environmental Impact");
  });
});
