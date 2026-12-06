// Timing rules for daily-practice reminders. Used by the send-reminders edge function
// (imported by relative path) and covered by tests in the app.
// The sender runs every 15 minutes, so a reminder is due in the 15 minutes from its set time.

export const REMINDER_WINDOW_MINUTES = 15;

export type LocalTime = { date: string; minutes: number };

// The person's local calendar date (yyyy-MM-dd) and minutes since local midnight.
// Returns null if the stored time zone is not one the runtime knows.
export function localTime(now: Date, timeZone: string): LocalTime | null {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
  } catch {
    return null;
  }
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(minutes)) return null;
  return { date, minutes: minutes % 1440 };
}

// Minutes since midnight for a stored Postgres time ("19:00" or "19:00:00").
export function clockMinutes(time: string): number {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return h * 60 + m;
}

// Due when the local time is within the window after the set time.
export function isDue(remindAt: string, localMinutes: number): boolean {
  const diff = (localMinutes - clockMinutes(remindAt) + 1440) % 1440;
  return diff < REMINDER_WINDOW_MINUTES;
}
