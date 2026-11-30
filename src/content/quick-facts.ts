export const QUICK_FACT_QUESTIONS = [
  { id: "trading", question: "How long have you been trading?", options: ["Under 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "5+ years"] },
  { id: "team", question: "How many people work in the business?", help: "Including you.", options: ["Just me", "2 to 4", "5 to 19", "20 to 99", "100+"] },
  { id: "revenue", question: "Compared with a year ago, your revenue is:", options: ["Lower", "About the same", "Up to 25% higher", "25 to 100% higher", "More than doubled", "Too early to say"] },
  { id: "evidence", question: "What can we check?", help: "Pick any that apply.", options: ["Online reviews", "Press coverage", "Case studies on our site", "A certification or past award", "None yet"] },
] as const;

export const CATEGORY_FACT_QUESTIONS = [
  { id: "payingCustomers", category: "new", parent: "trading", question: "Do you have paying customers?", options: ["Yes", "No"] },
  { id: "retention", category: "workplace", parent: "team", question: "How long does the average person stay?", options: ["Under 1 year", "1 to 2 years", "2 to 5 years", "5+ years"] },
  { id: "innovationUse", category: "innovation", parent: "revenue", question: "Is it already used by paying customers?", options: ["Not yet", "A few", "It's core to what we sell"] },
  { id: "impactMeasurement", category: "impact", parent: "evidence", question: "How do you measure it?", options: ["Not yet", "Our own tracking", "A published report", "Independently verified"] },
] as const;

export type FactId = "trading" | "team" | "revenue" | "payingCustomers" | "retention" | "innovationUse" | "impactMeasurement";
export type QuickFacts = Record<FactId, string> & { evidence: string[] };

export function emptyQuickFacts(): QuickFacts {
  return { trading: "", team: "", revenue: "", evidence: [], payingCustomers: "", retention: "", innovationUse: "", impactMeasurement: "" };
}

export function restoreQuickFacts(value: unknown): QuickFacts {
  const facts = emptyQuickFacts();
  if (!value || typeof value !== "object") return facts;
  const source = value as Record<string, unknown>;
  for (const question of [...QUICK_FACT_QUESTIONS, ...CATEGORY_FACT_QUESTIONS]) {
    const answer = source[question.id];
    if (question.id === "evidence") {
      if (Array.isArray(answer)) {
        facts.evidence = question.options.filter((option) => answer.includes(option));
        if (facts.evidence.includes("None yet")) facts.evidence = ["None yet"];
      }
    } else if (typeof answer === "string" && question.options.some((option) => option === answer)) facts[question.id] = answer;
  }
  return facts;
}

export function toggleEvidence(current: readonly string[], answer: string): string[] {
  if (current.includes(answer)) return current.filter((value) => value !== answer);
  if (answer === "None yet") return [answer];
  return [...current.filter((value) => value !== "None yet"), answer];
}

export function validateQuickFacts(facts: QuickFacts, selected: readonly string[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const question of [...QUICK_FACT_QUESTIONS, ...CATEGORY_FACT_QUESTIONS.filter((question) => selected.includes(question.category))]) {
    const answer = facts[question.id];
    const valid = Array.isArray(answer)
      ? answer.length > 0 && answer.every((value) => question.options.some((option) => option === value)) && (!answer.includes("None yet") || answer.length === 1)
      : question.options.some((option) => option === answer);
    if (!valid) errors[question.id] = "Choose an answer to continue.";
  }
  return errors;
}

export function quickFactNotes(facts: QuickFacts, selected: readonly string[]) {
  const notes: Array<{ category: string; parent: string; text: string }> = [];
  if (selected.includes("workplace") && ["Just me", "2 to 4"].includes(facts.team)) notes.push({ category: "workplace", parent: "team", text: "Workplace Culture is for teams of five or more. You can untick it on step 2." });
  if (selected.includes("growth") && ["Under 1 year", "1 to 2 years"].includes(facts.trading)) notes.push({ category: "growth", parent: "trading", text: "Business Growth needs at least two years of trading. You can untick it on step 2." });
  if (selected.includes("new") && ["3 to 5 years", "5+ years"].includes(facts.trading)) notes.push({ category: "new", parent: "trading", text: "New Business is for businesses that started trading in the last three years. You can untick it on step 2." });
  if (selected.includes("new") && facts.payingCustomers === "No") notes.push({ category: "new", parent: "payingCustomers", text: "New Business needs paying customers. You can untick it on step 2." });
  return notes;
}

export function shouldSendHomeEntry(hostname: string): boolean {
  return hostname === "entrepreneurawards.co" || hostname === "www.entrepreneurawards.co";
}