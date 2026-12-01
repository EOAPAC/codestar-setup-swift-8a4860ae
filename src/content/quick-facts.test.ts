import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CATEGORY_FACT_QUESTIONS, emptyQuickFacts, PANEL_NOTE_MAX_LENGTH, QUICK_FACT_QUESTIONS, quickFactNotes, restoreQuickFacts, shouldSendHomeEntry, validateQuickFacts } from "./quick-facts";
import { emptyHomeEntryProgress, homeEntrySubmission, restoreHomeEntryProgress, validateHomeEntryStep } from "./home-entry";
import { joinCategoryNames, readThankYouEntry } from "./entry-thank-you";

function answeredFacts() {
  return { ...emptyQuickFacts(), trading: "2 to 3 years", team: "5 to 19", revenue: "About the same", payingCustomers: "Yes", retention: "2 to 5 years", innovationUse: "A few", impactMeasurement: "Our own tracking" };
}

describe("quick-facts rules", () => {
  it("asks everyone exactly three questions: trading time, team size and revenue", () => {
    assert.deepEqual(QUICK_FACT_QUESTIONS.map((question) => question.id), ["trading", "team", "revenue"]);
  });
  it("shows Innovation then Social or Environmental Impact under the revenue question", () => {
    assert.deepEqual(CATEGORY_FACT_QUESTIONS.filter((question) => question.parent === "revenue").map((question) => question.category), ["innovation", "impact"]);
  });
  for (const id of ["trading", "team", "revenue"] as const) {
    it(`requires the universal ${id} answer`, () => {
      const facts = answeredFacts();
      facts[id] = "";
      assert.deepEqual(validateQuickFacts(facts, []), { [id]: "Choose an answer to continue." });
    });
  }
  for (const question of CATEGORY_FACT_QUESTIONS) {
    it(`requires ${question.id} only for ${question.category}`, () => {
      const facts = answeredFacts();
      facts[question.id] = "";
      assert.deepEqual(validateQuickFacts(facts, []), {});
      assert.deepEqual(validateQuickFacts(facts, [question.category]), { [question.id]: "Choose an answer to continue." });
    });
  }
  it("Business Growth adds no extra required question", () => {
    assert.deepEqual(validateQuickFacts(answeredFacts(), ["growth"]), {});
  });
  it("the optional panel box never blocks the step", () => {
    const progress = emptyHomeEntryProgress();
    progress.quickFacts = answeredFacts();
    assert.deepEqual(validateHomeEntryStep(progress, 2), {});
  });
  for (const team of ["Just me", "2 to 4", "5 to 19", "20 to 99", "100+"]) {
    it(`Workplace Culture note checks team ${team} without blocking`, () => {
      const facts = { ...answeredFacts(), team };
      assert.equal(quickFactNotes(facts, ["workplace"]).length, ["Just me", "2 to 4"].includes(team) ? 1 : 0);
      assert.deepEqual(validateQuickFacts(facts, ["workplace"]), {});
    });
  }
  for (const trading of ["Under 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "5+ years"]) {
    it(`Business Growth note checks trading ${trading} without blocking`, () => {
      const facts = { ...answeredFacts(), trading };
      assert.equal(quickFactNotes(facts, ["growth"]).length, ["Under 1 year", "1 to 2 years"].includes(trading) ? 1 : 0);
      assert.deepEqual(validateQuickFacts(facts, ["growth"]), {});
    });
    it(`New Business note checks trading ${trading} without blocking`, () => {
      const facts = { ...answeredFacts(), trading };
      assert.equal(quickFactNotes(facts, ["new"]).length, ["3 to 5 years", "5+ years"].includes(trading) ? 1 : 0);
      assert.deepEqual(validateQuickFacts(facts, ["new"]), {});
    });
  }
  it("New Business with no paying customers shows a non-blocking note", () => {
    const facts = { ...answeredFacts(), payingCustomers: "No" };
    assert.equal(quickFactNotes(facts, ["new"])[0]?.parent, "payingCustomers");
    assert.deepEqual(validateQuickFacts(facts, ["new"]), {});
    assert.deepEqual(quickFactNotes(facts, []), []);
  });
  for (const host of ["entrepreneurawards.co", "www.entrepreneurawards.co", "localhost", "codestar-setup-swift.lovable.app", "id-preview--test.lovable.app", "entrepreneurawards.co.test", "test.entrepreneurawards.co"]) {
    it(`allows HubSpot sends only on the production domain: ${host}`, () => {
      assert.equal(shouldSendHomeEntry(host), host === "entrepreneurawards.co" || host === "www.entrepreneurawards.co");
    });
  }
  it("saves all quick facts, impact title and at most 1,000 characters without new HubSpot fields", () => {
    const progress = emptyHomeEntryProgress();
    progress.details.firstName = " Alice ";
    progress.details.email = "alice@example.com";
    progress.selected = ["new", "impact", "growth"];
    progress.quickFacts = answeredFacts();
    progress.impactTitle = "Environmental Impact Award";
    progress.standoutResult = "x".repeat(1010);
    const submission = homeEntrySubmission(progress);
    const entry = readThankYouEntry(JSON.stringify(submission.saved));
    assert.ok(entry);
    assert.equal(entry.firstName, "Alice");
    assert.equal(entry.paidCount, 2);
    assert.deepEqual(entry.categories, ["high-growth-founder", "impact-leader", "emerging-founder"]);
    assert.deepEqual(entry.quickFacts, progress.quickFacts);
    assert.equal(entry.impactTitle, "Environmental Impact Award");
    assert.equal(entry.standoutResult.length, PANEL_NOTE_MAX_LENGTH);
    assert.equal(PANEL_NOTE_MAX_LENGTH, 1000);
    assert.equal(submission.fields.some((field) => /quick|score|trading|retention|revenue|evidence|standout/.test(field.name)), false);
    assert.equal(restoreHomeEntryProgress(JSON.stringify(progress))?.standoutResult.length, 1000);
  });
  it("treats missing or invalid browser entries as the general confirmation", () => {
    for (const raw of [null, "broken", "{}", JSON.stringify({ firstName: "A", email: "a@example.com", categories: [] })]) assert.equal(readThankYouEntry(raw), null);
  });
  it("joins selected categories in ordinary list order", () => {
    assert.equal(joinCategoryNames(["New Business"]), "New Business");
    assert.equal(joinCategoryNames(["Business Growth", "Innovation"]), "Business Growth and Innovation");
    assert.equal(joinCategoryNames(["Business Growth", "Innovation", "New Business"]), "Business Growth, Innovation and New Business");
  });
  it("discards invalid restored answers and answers to the removed question", () => {
    assert.equal(restoreQuickFacts({ trading: "invalid" }).trading, "");
    assert.equal("evidence" in restoreQuickFacts({ evidence: ["Online reviews"] }), false);
  });
});