import { paidCount, type SavedEntry } from "./entry-categories";
import { HOME_ENTRY_CATEGORIES } from "./home-entry";
import { PANEL_NOTE_MAX_LENGTH, restoreQuickFacts, type QuickFacts } from "./quick-facts";

export type ThankYouEntry = SavedEntry & { quickFacts: QuickFacts; impactTitle: string; standoutResult: string };

export type ThankYouCategory = (typeof HOME_ENTRY_CATEGORIES)[number];

/** Short names printed on the seal for each category. */
export const CATEGORY_SEAL_TITLE = {
  growth: "Business Growth",
  innovation: "Innovation",
  workplace: "Workplace Culture",
  impact: "Impact",
  new: "New Business",
} as const;

/** The award title shown on the payment and thank-you pages; Impact uses the entrant's own choice once made. */
export function titleIfSelected(category: ThankYouCategory, impactTitle: string): string {
  return category.id === "impact" && impactTitle ? impactTitle : category.title;
}

export function sealTitle(category: ThankYouCategory, impactTitle: string): string {
  return category.id === "impact" && impactTitle ? impactTitle.replace(" Award", "") : CATEGORY_SEAL_TITLE[category.id];
}

/** Selected categories in the order the entry form lists them. */
export function entryCategories(entry: Pick<SavedEntry, "categories"> | null | undefined): ThankYouCategory[] {
  return HOME_ENTRY_CATEGORIES.filter((category) => entry?.categories.includes(category.value));
}

export function readThankYouEntry(raw: string | null): ThankYouEntry | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const source = parsed as Record<string, unknown>;
    if (!Array.isArray(source["categories"]) || typeof source["firstName"] !== "string" || typeof source["email"] !== "string") return null;
    const categories = HOME_ENTRY_CATEGORIES.filter((category) => source["categories"] instanceof Array && source["categories"].includes(category.value)).map((category) => category.value);
    if (!categories.length) return null;
    return {
      firstName: source["firstName"].trim(),
      lastName: typeof source["lastName"] === "string" ? source["lastName"].trim() : "",
      company: typeof source["company"] === "string" ? source["company"].trim() : "",
      email: source["email"], categories, paidCount: paidCount(categories),
      quickFacts: restoreQuickFacts(source["quickFacts"]),
      impactTitle: ["Social Impact Award", "Environmental Impact Award"].includes(String(source["impactTitle"])) ? String(source["impactTitle"]) : "",
      standoutResult: typeof source["standoutResult"] === "string" ? source["standoutResult"].slice(0, PANEL_NOTE_MAX_LENGTH) : "",
    };
  } catch { return null; }
}

export function joinCategoryNames(names: readonly string[]): string {
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1] ?? ""}`;
}