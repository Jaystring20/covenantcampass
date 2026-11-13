// Daily and weekly practice. Each habit is short, practical, and tied to a concept card.

export type Practice = { key: string; title: string; detail: string };

export const DAILY_PRACTICES: Practice[] = [
  {
    key: "listen",
    title: "Listen until they finish",
    detail: "Let your partner complete a thought before you respond.",
  },
  {
    key: "appreciate",
    title: "Name one thing you appreciate",
    detail: "Say it out loud, in your partner's love language if you know it.",
  },
  {
    key: "ask",
    title: "Ask one question about their day",
    detail: "Then listen to the answer rather than preparing yours.",
  },
  {
    key: "reflect",
    title: "Reflect for two minutes",
    detail: "Notice how you felt today and what you want to bring to tomorrow.",
  },
];

export const WEEKLY_REVIEW: Practice = {
  key: "weekly_review",
  title: "Weekly review",
  detail: "Name one win, one miss and one lesson from this week.",
};

export const LEVEL_SIZE = 10;

// Consecutive days with at least one check-in, counting back from today. If today has none yet,
// the streak still counts from yesterday, so it doesn't reset before the day is over.
export function currentStreak(dates: string[], today: string): number {
  const days = new Set(dates);
  let cursor = days.has(today) ? today : shiftDay(today, -1);
  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return count;
}

export function levelFor(totalCheckins: number): {
  level: number;
  intoLevel: number;
  progress: number;
} {
  const level = Math.floor(totalCheckins / LEVEL_SIZE) + 1;
  const intoLevel = totalCheckins % LEVEL_SIZE;
  return { level, intoLevel, progress: intoLevel / LEVEL_SIZE };
}

// Monday of the week containing the date (YYYY-MM-DD in, YYYY-MM-DD out).
export function weekStart(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}

export function shiftDay(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
