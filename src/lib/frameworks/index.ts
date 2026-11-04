import type { Dim, LikertItem, ModuleId } from "./types";
import { LOVE_DIMS, LOVE_PAIRS, LOVE_DIALECTS } from "./love";
import { APOLOGY_DIMS, APOLOGY_PAIRS, APOLOGY_DIALECTS } from "./apology";
import { MONEY_DIMS, MONEY_ITEMS, MONEY_L2 } from "./money";
import { CONFLICT_DIMS, CONFLICT_ITEMS, CONFLICT_L2 } from "./conflict";

export * from "./types";

export const MODULES: { id: ModuleId; title: string; blurb: string; minutes: number }[] = [
  { id: "wheel", title: "Wheel of Life", blurb: "Rate how satisfied you are in each area, and how much it matters.", minutes: 5 },
  { id: "values", title: "Core Values Sort", blurb: "Shortlist the values that feel like you, then rank your top 5.", minutes: 6 },
  { id: "love", title: "Love Languages", blurb: "Choose between everyday moments to find how you feel most loved.", minutes: 8 },
  { id: "apology", title: "Apology Languages", blurb: "Discover what helps an apology truly land for you.", minutes: 6 },
  { id: "money", title: "Money Personality", blurb: "How you think, feel and act around money.", minutes: 6 },
  { id: "conflict", title: "Conflict Style", blurb: "How you move through disagreement, and how you repair.", minutes: 5 },
  { id: "vision", title: "Vision & Strengths", blurb: "Write your personal vision, and name the strengths you see in your partner.", minutes: 10 },
];
export const MODULE_IDS = MODULES.map((m) => m.id);
export const moduleTitle = (id: string) => MODULES.find((m) => m.id === id)?.title ?? id;

export const DEFAULT_DOMAINS = ["Faith", "Finances", "Career", "Family", "Health", "Rest", "Personal Growth", "Romance"];

export const VALUES_POOL = [
  "Faith", "Family", "Honesty", "Loyalty", "Kindness", "Generosity", "Adventure", "Security",
  "Freedom", "Growth", "Wisdom", "Humility", "Courage", "Justice", "Service", "Excellence",
  "Creativity", "Health", "Peace", "Joy", "Gratitude", "Respect", "Responsibility", "Stewardship",
  "Community", "Hospitality", "Tradition", "Ambition", "Learning", "Simplicity", "Patience",
  "Forgiveness", "Integrity", "Legacy", "Rest", "Fun", "Compassion", "Discipline", "Faithfulness",
];
export const SHORTLIST_MIN = 10;
export const SHORTLIST_MAX = 12;

export const FORCED_CONFIG = {
  love: { dims: LOVE_DIMS, pairs: LOVE_PAIRS, dialects: LOVE_DIALECTS, prompt: "Which would make you feel more loved?" },
  apology: { dims: APOLOGY_DIMS, pairs: APOLOGY_PAIRS, dialects: APOLOGY_DIALECTS, prompt: "After being hurt, which would matter more to you?" },
};
export const LIKERT_CONFIG = {
  money: { dims: MONEY_DIMS, items: MONEY_ITEMS, l2: MONEY_L2, l2Mode: "top" as const, l2Title: "Your money expression" },
  conflict: { dims: CONFLICT_DIMS, items: CONFLICT_ITEMS, l2: CONFLICT_L2, l2Mode: "all" as const, l2Title: "How you like to repair" },
};
export const LIKERT_LABELS = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"];

export type Scored = { scores: Record<string, number>; ranked: string[]; primary: string; secondary: string };

function rank(scores: Record<string, number>): Scored {
  const ranked = Object.keys(scores).sort((a, b) => scores[b]! - scores[a]!);
  return { scores, ranked, primary: ranked[0]!, secondary: ranked[1]! };
}

/** Forced-choice: each selection adds a point to its category. */
export function scoreForced(dims: Dim[], choices: Record<string, string>): Scored {
  const s: Record<string, number> = Object.fromEntries(dims.map((d) => [d.key, 0]));
  Object.values(choices ?? {}).forEach((k) => { if (k in s) s[k] = s[k]! + 1; });
  return rank(s);
}

/** Likert: average per dimension (1–5). */
export function scoreLikert(dims: Dim[], items: LikertItem[], likert: Record<string, number>): Scored {
  const s: Record<string, number> = {};
  dims.forEach((d) => {
    const vals = items.filter((i) => i.dim === d.key).map((i) => likert?.[i.id]).filter((v): v is number => typeof v === "number");
    s[d.key] = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;
  });
  return rank(s);
}

/** Ranking: rank 1 = 5 points down to rank 5 = 1 point. */
export function valuePoints(top5: string[]): Record<string, number> {
  return Object.fromEntries(top5.map((v, i) => [v, 5 - i]));
}

export const dimLabel = (dims: Dim[], key: string) => dims.find((d) => d.key === key)?.label ?? key;

/** Assessments unlock progressively as a couple graduates. Must match public.stage_modules() in the database. */
export const STAGE_ORDER = ["dating", "courting", "engaged", "married"] as const;
export function stageModules(stage: string | null | undefined): ModuleId[] {
  if (stage === "dating") return ["wheel", "values", "vision"];
  if (stage === "courting") return ["wheel", "values", "vision", "love", "apology", "conflict"];
  return ["wheel", "values", "vision", "love", "apology", "conflict", "money"];
}
export const GRADUATION: Record<string, { next: string; nextLabel: string; checklist: string[] }> = {
  dating: { next: "courting", nextLabel: "Courtship", checklist: [
    "We've both said out loud that we are pursuing marriage together",
    "We have peace about this after praying, separately and together",
    "Our non-negotiables are clear and we're aligned on them",
    "A pastor, mentor or family member we trust knows and affirms this" ] },
  courting: { next: "engaged", nextLabel: "Engaged", checklist: [
    "We've talked through our biggest gaps with a mentor or counselor",
    "We agree on roles, children and extended family expectations",
    "We know how we each handle conflict and how we repair",
    "We've agreed to marry" ] },
  engaged: { next: "married", nextLabel: "Married", checklist: [
    "We've finished premarital counseling",
    "We have a written first-year budget and giving plan",
    "We've planned our wedding day and our first year together" ] },
};
