import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { ReminderSettings } from "@/components/ReminderSettings";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import {
  DAILY_PRACTICES,
  LEVEL_SIZE,
  WEEKLY_REVIEW,
  currentStreak,
  levelFor,
  weekStart,
} from "@/lib/practice";
import { PRIVACY_SHORT } from "@/lib/privacy";

export const Route = createFileRoute("/_authenticated/practice")({
  head: () => ({
    meta: [
      { title: "Daily practice — Covenant Compass" },
      {
        name: "description",
        content: "Short daily and weekly habits that build connection, one day at a time.",
      },
    ],
  }),
  component: PracticePage,
});

type Checkin = { check_date: string; practice_key: string };

function PracticePage() {
  const qc = useQueryClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const {
    data: rows = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["practice"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("practice_checkins")
        .select("check_date, practice_key")
        .order("check_date", { ascending: false });
      if (error) throw error;
      return data as Checkin[];
    },
  });

  const doneToday = new Set(rows.filter((r) => r.check_date === today).map((r) => r.practice_key));
  const weekFrom = weekStart(today);
  const doneThisWeek = new Set(
    rows
      .filter((r) => r.check_date >= weekFrom && r.practice_key === WEEKLY_REVIEW.key)
      .map((r) => r.check_date),
  );
  const streakDays = [...new Set(rows.map((r) => r.check_date))];
  const streak = currentStreak(streakDays, today);
  const { level, intoLevel, progress } = levelFor(rows.length);

  async function toggle(key: string, on: boolean) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const result = on
      ? await supabase
          .from("practice_checkins")
          .insert({ user_id: user.id, check_date: today, practice_key: key })
      : await supabase
          .from("practice_checkins")
          .delete()
          .eq("check_date", today)
          .eq("practice_key", key);
    if (result.error) toast.error(result.error.message);
    else await qc.invalidateQueries({ queryKey: ["practice"] });
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          Daily practice
        </p>
        <h1 className="mt-2 text-4xl font-semibold">Today's habits</h1>
        <p className="mt-2 text-muted-foreground">Small, practical steps. {PRIVACY_SHORT}</p>

        {isLoading && <p className="mt-8 text-muted-foreground">Loading…</p>}
        {error && <p className="mt-8 text-destructive">{(error as Error).message}</p>}

        {!isLoading && !error && (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-3">
              <Stat label="Streak" value={`${streak} ${streak === 1 ? "day" : "days"}`} />
              <Stat label="Level" value={String(level)} />
              <Stat label="Check-ins" value={String(rows.length)} />
            </section>

            <section className="mt-4 rounded-3xl bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">Level {level}</span>
                <span className="text-muted-foreground">
                  {intoLevel} of {LEVEL_SIZE} to level {level + 1}
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </section>

            <section className="mt-8 space-y-3">
              {DAILY_PRACTICES.map((p) => (
                <label
                  key={p.key}
                  className="flex cursor-pointer items-start gap-4 rounded-2xl bg-card p-5 shadow-soft"
                >
                  <Checkbox
                    className="mt-1"
                    checked={doneToday.has(p.key)}
                    onCheckedChange={(on) => void toggle(p.key, on === true)}
                  />
                  <span>
                    <span className="block font-semibold">{p.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{p.detail}</span>
                  </span>
                </label>
              ))}
            </section>

            <section className="mt-6 rounded-3xl bg-warm p-6">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                This week
              </p>
              <label className="mt-3 flex cursor-pointer items-start gap-4">
                <Checkbox
                  className="mt-1"
                  checked={doneThisWeek.has(today)}
                  onCheckedChange={(on) => void toggle(WEEKLY_REVIEW.key, on === true)}
                />
                <span>
                  <span className="block font-semibold">{WEEKLY_REVIEW.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {WEEKLY_REVIEW.detail}
                  </span>
                  <span className="mt-2 block text-xs text-muted-foreground">
                    {doneThisWeek.size} {doneThisWeek.size === 1 ? "review" : "reviews"} this week
                  </span>
                </span>
              </label>
            </section>
            <ReminderSettings />
          </>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card p-5 text-center shadow-soft">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}
