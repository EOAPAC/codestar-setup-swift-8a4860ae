import { checkoutUrl, hiddenEntryFields, INDUSTRIES, normalizeProfileUrl, orderCategories, paidCount, type SavedEntry } from "./entry-categories";
import { selectedTestCategories, type TestProgress } from "./test-entry";

// Keep existing CRM option values and payment links while presenting the final category names.
const CATEGORY_VALUES = {
  growth: "high-growth-founder",
  innovation: "innovator",
  turnaround: "turnaround-leader",
  workplace: "employer-of-choice",
  impact: "impact-leader",
  new: "emerging-founder",
} as const;

export const FINAL_ENTRY_PROGRESS_KEY = "ea-final-entry-v1";

export function finalEntrySubmission(progress: TestProgress) {
  const categories = selectedTestCategories(progress.selected);
  const selected = categories.map((category) => CATEGORY_VALUES[category.id]);
  const ordered = orderCategories(selected);
  const fields: Array<{ name: string; value: string }> = [];
  const add = (name: string, value: string) => {
    const trimmed = value.trim();
    if (trimmed) fields.push({ name, value: trimmed });
  };
  add("firstname", progress.details.firstName);
  add("lastname", progress.details.lastName);
  add("email", progress.details.email);
  add("0-2/name", progress.details.company);
  add("linkedin_or_profile_url", normalizeProfileUrl(progress.details.profile));
  add("ea_industry", INDUSTRIES.find((industry) => industry.label === progress.details.industry)?.value ?? "other");
  add("ea_categories", ordered.map((category) => category.value).join(";"));
  add("what_do_you_do", progress.answers["business"] ?? "");
  add("standout_achievement", progress.answers["achievement"] ?? "");
  add("why_exceptional", progress.answers["exceptional"] ?? "");
  for (const category of categories) {
    const target = ordered.find((entry) => entry.value === CATEGORY_VALUES[category.id]);
    const answer = progress.answers[category.id] ?? "";
    const titledAnswer = category.id === "impact" ? `${progress.impactTitle}: ${answer}` : answer;
    if (target?.question) add(target.question.field, titledAnswer);
  }
  const hidden = hiddenEntryFields(selected);
  hidden["ea_categories_text"] = categories.map((category) => category.name).join(", ");
  for (const [name, value] of Object.entries(hidden)) fields.push({ name, value });
  add("ea_category_answers", categories.map((category) => {
    const title = category.id === "impact" ? ` (${progress.impactTitle})` : "";
    return `${category.name}${title}: ${(progress.answers[category.id] ?? "").trim()}`;
  }).join("\n\n"));
  const count = paidCount(selected);
  const saved: SavedEntry = { firstName: progress.details.firstName.trim(), email: progress.details.email.trim(), categories: selected, paidCount: count };
  return { fields, saved, checkout: checkoutUrl(count, saved.email) };
}