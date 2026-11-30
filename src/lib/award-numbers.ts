export const AWARD_NUMBERS = [
  { value: 389, label: "Awards given", suffix: "+" },
  { value: 250, label: "Founders recognised", suffix: "" },
  { value: 13, label: "Countries with winners", suffix: "" },
] as const;

export function countAwardNumber(value: number, elapsed: number, delay = 0) {
  const progress = Math.min(1, Math.max(0, (elapsed - delay) / 1200));
  return Math.round(value * (1 - (1 - progress) ** 3));
}