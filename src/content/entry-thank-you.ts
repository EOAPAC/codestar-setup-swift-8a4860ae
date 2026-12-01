import { paidCount, type SavedEntry } from "./entry-categories";
import { HOME_ENTRY_CATEGORIES } from "./home-entry";
import { PANEL_NOTE_MAX_LENGTH, restoreQuickFacts, type QuickFacts } from "./quick-facts";

export type ThankYouEntry = SavedEntry & { quickFacts: QuickFacts; impactTitle: string; standoutResult: string };

export const CATEGORY_REVIEW = {
  growth: { shortTitle: "Business Growth", looksAt: "How long you have been trading and how your revenue has changed against a year ago.", wouldHelp: "A public figure, case study or press mention about your growth." },
  innovation: { shortTitle: "Innovation", looksAt: "What you introduced, whether paying customers already use it, and what changed for them.", wouldHelp: "A product page, demo or customer story that shows it in use." },
  workplace: { shortTitle: "Workplace Culture", looksAt: "Your team size, how long people stay and what makes it a better place to work. It is for teams of five or more.", wouldHelp: "Employee reviews, a careers page or retention figures you can share." },
  impact: { shortTitle: "Impact", looksAt: "Who or what benefits, what changed, and how you measure it.", wouldHelp: "An impact report, a partner statement or published figures." },
  new: { shortTitle: "New Business", looksAt: "That you started trading in the last three years, have paying customers, and what you have built since.", wouldHelp: "Customer reviews or a link that shows you are trading." },
} as const;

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
      firstName: source["firstName"].trim(), email: source["email"], categories, paidCount: paidCount(categories),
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