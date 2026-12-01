export const QUICK_FACT_QUESTIONS = [
  { id: "trading", question: "How long have you been in business?", options: ["Under 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "5+ years"] },
  { id: "team", question: "How many people work in the business?", help: "Including you.", options: ["Just me", "2 to 4", "5 to 19", "20 to 99", "100+"] },
  { id: "revenue", question: "Compared with a year ago, your revenue is:", options: ["Lower", "About the same", "Up to 25% higher", "25 to 100% higher", "More than doubled", "Too early to say"] },
] as const;

export type FactId = "trading" | "team" | "revenue";

export const CRITERIA_SCORE_QUESTIONS = [
  { id: "originality", name: "Originality", question: "How different is your approach from others in your field?", left: "Much the same", right: "Nothing else like it" },
  { id: "traction", name: "Traction", question: "How much real progress can you show from the last 12 months?", left: "Early signs", right: "Clear, measurable results" },
] as const;
// The third criterion is answered in the entrant's own words rather than scored.
export const STANDOUT_ACHIEVEMENT = { id: "standout", name: "A standout achievement", question: "What is the one thing you're proudest of, and what made it hard?" } as const;
export const CRITERIA_SCORE_VALUES = [1, 2, 3, 4, 5] as const;

export type CriteriaScoreId = (typeof CRITERIA_SCORE_QUESTIONS)[number]["id"];
// 0 means not yet scored.
export type CriteriaScores = Record<CriteriaScoreId, number>;

function isCriteriaScore(value: unknown): value is number {
  return CRITERIA_SCORE_VALUES.some((score) => score === value);
}

export function emptyCriteriaScores(): CriteriaScores {
  return { originality: 0, traction: 0 };
}

export function restoreCriteriaScores(value: unknown): CriteriaScores {
  const scores = emptyCriteriaScores();
  if (!value || typeof value !== "object") return scores;
  const source = value as Record<string, unknown>;
  for (const question of CRITERIA_SCORE_QUESTIONS) {
    const score = source[question.id];
    if (isCriteriaScore(score)) scores[question.id] = score;
  }
  return scores;
}

export function validateCriteriaScores(scores: CriteriaScores): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const question of CRITERIA_SCORE_QUESTIONS) {
    if (!isCriteriaScore(scores[question.id])) errors[question.id] = "Choose a score to continue.";
  }
  return errors;
}
export type QuickFacts = Record<FactId, string>;

export const PANEL_NOTE_MAX_LENGTH = 1000;

export function emptyQuickFacts(): QuickFacts {
  return { trading: "", team: "", revenue: "" };
}

export function restoreQuickFacts(value: unknown): QuickFacts {
  const facts = emptyQuickFacts();
  if (!value || typeof value !== "object") return facts;
  const source = value as Record<string, unknown>;
  for (const question of QUICK_FACT_QUESTIONS) {
    const answer = source[question.id];
    if (typeof answer === "string" && question.options.some((option) => option === answer)) facts[question.id] = answer;
  }
  return facts;
}

export function validateQuickFacts(facts: QuickFacts): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const question of QUICK_FACT_QUESTIONS) {
    const answer = facts[question.id];
    if (!question.options.some((option) => option === answer)) errors[question.id] = "Choose an answer to continue.";
  }
  return errors;
}

export function quickFactNotes(facts: QuickFacts, selected: readonly string[]) {
  const notes: Array<{ category: string; parent: string; text: string }> = [];
  if (selected.includes("workplace") && ["Just me", "2 to 4"].includes(facts.team)) notes.push({ category: "workplace", parent: "team", text: "Workplace Culture is for teams of five or more. You can untick it on step 2." });
  if (selected.includes("growth") && ["Under 1 year", "1 to 2 years"].includes(facts.trading)) notes.push({ category: "growth", parent: "trading", text: "Business Growth needs at least two years of trading. You can untick it on step 2." });
  if (selected.includes("new") && ["3 to 5 years", "5+ years"].includes(facts.trading)) notes.push({ category: "new", parent: "trading", text: "New Business is for businesses that started trading in the last three years. You can untick it on step 2." });
  return notes;
}

export function validateStandoutAchievement(answer: string): Record<string, string> {
  return answer.trim() ? {} : { [STANDOUT_ACHIEVEMENT.id]: "Tell us about your standout achievement to continue." };
}

export function shouldSendHomeEntry(hostname: string): boolean {
  return hostname === "entrepreneurawards.co" || hostname === "www.entrepreneurawards.co";
}