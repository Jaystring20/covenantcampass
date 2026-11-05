import type { ModuleId } from "./types";

export type AssessGuide = { how: string[]; example: string };

/** How to answer each assessment, with one worked example. Shown on the assessment page. */
export const ASSESS_GUIDE: Record<ModuleId, AssessGuide> = {
  wheel: {
    how: [
      "For each area, rate how satisfied you are today (1 to 10), then how important it is to you.",
      "Be honest rather than hopeful. Your partner only sees these numbers at the reveal.",
      "Rename an area or add your own (up to 12) if something important is missing.",
    ],
    example: "Finances: satisfaction 5, importance 9. We're saving, but money still feels tight, and it matters a lot for our peace.",
  },
  values: {
    how: [
      "Shortlist 10 to 12 values that feel most like you.",
      "Then rank your top 5, most important first.",
      "Choose the values you would defend under pressure, not the ones that sound good.",
    ],
    example: "Top 5: Faith, Family, Honesty, Generosity, Peace.",
  },
  love: {
    how: [
      "Each question offers two everyday moments. Pick the one that would make you feel more loved.",
      "Go with your first instinct. There are no right answers.",
      "Part 2 asks how your top styles show up in daily life.",
    ],
    example: "A partner who plans a quiet evening together, or one who surprises you with a small gift. Choosing the evening suggests 'Quality time'.",
  },
  apology: {
    how: [
      "Each question asks what would matter most to you after you've been hurt.",
      "Think of a real hurt you have felt, not an ideal apology.",
      "Part 2 explores how your top needs show up.",
    ],
    example: "After a hurt, what would matter more: hearing that they're sorry, or seeing them change how they act?",
  },
  money: {
    how: [
      "Rate each statement from 1 (strongly disagree) to 5 (strongly agree).",
      "Answer about how you actually behave with money, not how you think you should.",
      "Part 2 asks how your style shows up day to day.",
    ],
    example: "'I check my account balance often.' Strongly agreeing points toward a planner or saver style.",
  },
  conflict: {
    how: [
      "Rate each statement by how true it is for you during a real disagreement.",
      "Think of your most recent disagreement with your partner.",
      "Part 2 asks how you like to repair things afterwards.",
    ],
    example: "'I need time to cool down before I can talk.' Strongly agreeing points toward avoiding for a while, then returning to the conversation.",
  },
  vision: {
    how: [
      "Write at least three of the five short answers. Concrete is better than perfect.",
      "Describe what is true for you, not what you think others expect.",
      "Then name up to five strengths you see in your partner, and add a short note if you like.",
    ],
    example: "Goals: save three months of expenses, read one book a month together, start a weekly date night.",
  },
};

/** Example answers shown under each Vision & Strengths prompt. */
export const VISION_EXAMPLES: Record<string, string> = {
  calling: "I want my work to bless people, and to leave my family better off for it.",
  five_years: "Married and settled in our own home, serving at church, with a steady income and time to rest.",
  goals: "Save three months of expenses. Read one book a month together. Start a weekly date night.",
  non_negotiables: "Honesty about money, and praying together before big decisions.",
  growth: "I tend to avoid hard money conversations, and I want to listen more before I defend myself.",
};
