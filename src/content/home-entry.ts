import { hiddenEntryFields, INDUSTRIES, normalizeProfileUrl, orderCategories, paidCount, type SavedEntry } from "./entry-categories";

export const HOME_ENTRY_PROGRESS_KEY = "ea-final-entry-v2";
export const HOME_ENTRY_STEPS = ["About you", "Categories", "Score yourself"] as const;

export const HOME_ENTRY_CATEGORIES = [
  { id: "growth", value: "high-growth-founder", name: "Business Growth", title: "Business Growth Award", description: "Measurably larger than a year ago. At least two years of trading.", desktopDescription: "Measurably larger than a year ago, with at least two years of trading." },
  { id: "innovation", value: "innovator", name: "Innovation", title: "Innovation Award", description: "Something you introduced works better than the alternative, and it's already in use.", desktopDescription: "Works better than the alternative and is already in use." },
  { id: "workplace", value: "employer-of-choice", name: "Workplace Culture", title: "Workplace Culture Award", description: "A better place to work, and you can show why people stay. Five or more employees.", desktopDescription: "A better place to work, and proof people stay. Five or more staff." },
  { id: "impact", value: "impact-leader", name: "Social or Environmental Impact", title: "Social Impact Award or Environmental Impact Award, your choice", description: "A measurable benefit for people, a community or the environment.", desktopDescription: "A measurable benefit for people, a community or the environment." },
] as const;

export type HomeCategoryId = (typeof HOME_ENTRY_CATEGORIES)[number]["id"];
export type HomeScoreId = "originality" | "traction";
export const HOME_STANDOUT_MAX = 1000;
export const HOME_INDUSTRY_OTHER = "Other";
export const HOME_INDUSTRY_OTHER_MAX = 100;
export type HomeEntryDetails = { firstName: string; lastName: string; email: string; company: string; profile: string; industry: string; industryOther: string };
export type HomeEntryProgress = {
  step: number;
  details: HomeEntryDetails;
  selected: HomeCategoryId[];
  scores: Record<HomeScoreId, number>;
  standout: string;
  impactTitle: string;
};

export const HOME_SCORE_QUESTIONS: ReadonlyArray<{
  id: HomeScoreId;
  name: string;
  question: string;
  left: string;
  right: string;
}> = [
  { id: "originality", name: "Originality", question: "How different is your approach from others in your field?", left: "Much the same", right: "Nothing else like it" },
  { id: "traction", name: "Traction", question: "How much real progress can you show from the last 12 months?", left: "Early signs", right: "Clear, measurable results" },
];

export const HOME_STANDOUT_QUESTION = {
  name: "A standout achievement",
  question: "What's the one thing you're proudest of, and what made it hard?",
  hint: "A few sentences is plenty.",
} as const;

export const HOME_INDUSTRIES = INDUSTRIES.map((industry) => industry.label);

export function emptyHomeEntryProgress(): HomeEntryProgress {
  return {
    step: 0,
    details: { firstName: "", lastName: "", email: "", company: "", profile: "", industry: "", industryOther: "" },
    selected: [],
    scores: { originality: 0, traction: 0 },
    standout: "",
    impactTitle: "",
  };
}

export function selectedHomeCategories(selected: readonly string[]) {
  return HOME_ENTRY_CATEGORIES.filter((category) => selected.includes(category.id));
}

export function homeEntryCategoryName(value: string) {
  return HOME_ENTRY_CATEGORIES.find((category) => category.value === value)?.name ?? value;
}

export function toggleHomeCategory(progress: HomeEntryProgress, id: HomeCategoryId): HomeEntryProgress {
  return {
    ...progress,
    selected: progress.selected.includes(id)
      ? progress.selected.filter((value) => value !== id)
      : [...progress.selected, id],
  };
}

export function validateHomeEntryStep(progress: HomeEntryProgress, step: number): Record<string, string> {
  const errors: Record<string, string> = {};
  if (step === 1) {
    if (!progress.selected.length) errors["categories"] = "Select a category to continue.";
    if (progress.selected.includes("impact") && !["Social Impact Award", "Environmental Impact Award"].includes(progress.impactTitle)) {
      errors["impactTitle"] = "Choose the title that fits your result.";
    }
  }
  if (step === 2) {
    for (const question of HOME_SCORE_QUESTIONS) {
      const score = progress.scores[question.id];
      if (!Number.isInteger(score) || score < 1 || score > 5) errors[question.id] = "Choose a score to continue.";
    }
    if (!progress.standout.trim()) errors["standout"] = "Add a few sentences to continue.";
  }
  if (step === 0) {
    const labels = { firstName: "your first name", lastName: "your last name", email: "your email address", profile: "your LinkedIn profile or website", industry: "your industry" };
    for (const [key, label] of Object.entries(labels)) {
      if (!progress.details[key as keyof HomeEntryDetails].trim()) errors[key] = `Enter ${label}.`;
    }
    if (progress.details.industry === HOME_INDUSTRY_OTHER && !progress.details.industryOther.trim()) errors["industryOther"] = "Enter your industry.";
    if (progress.details.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(progress.details.email.trim())) {
      errors["email"] = "Enter an email address such as name@company.com.";
    }
    if (progress.details.profile.trim() && !/^[^\s]+\.[^\s]+$/.test(progress.details.profile.trim())) {
      errors["profile"] = "Enter an address with a dot and no spaces, such as company.com.";
    }
  }
  return errors;
}

export function restoreHomeEntryProgress(raw: string): HomeEntryProgress | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const source = parsed as Record<string, unknown>;
    if (!source["details"] || typeof source["details"] !== "object" || !Array.isArray(source["selected"])) return null;
    const progress = emptyHomeEntryProgress();
    const details = source["details"] as Record<string, unknown>;
    for (const key of Object.keys(progress.details) as (keyof HomeEntryDetails)[]) {
      if (typeof details[key] === "string") progress.details[key] = details[key];
    }
    // The typed industry only belongs to an "Other" choice.
    progress.details.industryOther = progress.details.industry === HOME_INDUSTRY_OTHER ? progress.details.industryOther.slice(0, HOME_INDUSTRY_OTHER_MAX) : "";
    progress.selected = selectedHomeCategories(source["selected"].filter((value): value is string => typeof value === "string")).map((category) => category.id);
    if (source["scores"] && typeof source["scores"] === "object") {
      const scores = source["scores"] as Record<string, unknown>;
      for (const question of HOME_SCORE_QUESTIONS) {
        const score = scores[question.id];
        if (typeof score === "number" && Number.isInteger(score) && score >= 1 && score <= 5) progress.scores[question.id] = score;
      }
    }
    if (typeof source["standout"] === "string") progress.standout = source["standout"].slice(0, HOME_STANDOUT_MAX);
    if (typeof source["step"] === "number" && Number.isInteger(source["step"])) progress.step = Math.min(2, Math.max(0, source["step"]));
    if (["Social Impact Award", "Environmental Impact Award"].includes(String(source["impactTitle"]))) progress.impactTitle = String(source["impactTitle"]);
    return progress;
  } catch {
    return null;
  }
}

export function homeEntrySubmission(progress: HomeEntryProgress) {
  const categories = selectedHomeCategories(progress.selected);
  const selected = categories.map((category) => category.value);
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
  if (progress.details.industry === HOME_INDUSTRY_OTHER) add("ea_industry_other", progress.details.industryOther.slice(0, HOME_INDUSTRY_OTHER_MAX));
  add("ea_categories", ordered.map((category) => category.value).join(";"));
  for (const question of HOME_SCORE_QUESTIONS) add(`ea_score_${question.id}`, String(progress.scores[question.id]));
  add("standout_achievement", progress.standout.slice(0, HOME_STANDOUT_MAX));
  if (progress.selected.includes("impact")) add("ea_answer_impact_leader", progress.impactTitle);

  const hidden = hiddenEntryFields(selected);
  hidden["ea_categories_text"] = categories.map((category) => category.name).join(", ");
  for (const [name, value] of Object.entries(hidden)) fields.push({ name, value });

  const count = paidCount(selected);
  const saved: SavedEntry = {
    firstName: progress.details.firstName.trim(),
    email: progress.details.email.trim(),
    categories: selected,
    paidCount: count,
  };
  return { fields, saved, destination: "/complete" };
}
