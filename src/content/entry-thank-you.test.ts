import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HOME_ENTRY_CATEGORIES } from "./home-entry";
import { entryCategories, readThankYouEntry, titleIfSelected } from "./entry-thank-you";

const impact = HOME_ENTRY_CATEGORIES.find((category) => category.id === "impact")!;
const growth = HOME_ENTRY_CATEGORIES.find((category) => category.id === "growth")!;

describe("saved entry summary", () => {
  it("uses the entrant's chosen impact title and the standard title elsewhere", () => {
    assert.equal(titleIfSelected(impact, "Social Impact Award"), "Social Impact Award");
    assert.equal(titleIfSelected(impact, ""), impact.title);
    assert.equal(titleIfSelected(growth, "Social Impact Award"), "Business Growth Award");
  });

  it("lists categories in the entry form's order", () => {
    const entry = { categories: ["emerging-founder", "innovator", "high-growth-founder"] };
    assert.deepEqual(entryCategories(entry).map((category) => category.name), ["Business Growth", "Innovation", "New Business"]);
  });

  it("reads name and business when saved and leaves them empty for older entries", () => {
    const base = { firstName: "Ada", email: "ada@example.com", categories: ["innovator"] };
    const full = readThankYouEntry(JSON.stringify({ ...base, lastName: " Lovelace ", company: "Engine Ltd" }));
    assert.equal(full?.lastName, "Lovelace");
    assert.equal(full?.company, "Engine Ltd");
    const older = readThankYouEntry(JSON.stringify(base));
    assert.equal(older?.lastName, "");
    assert.equal(older?.company, "");
  });
});
