import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Minus } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { supabase } from "@/integrations/supabase/client";
import {
  FORCED_CONFIG, LIKERT_CONFIG, MODULES, MODULE_IDS, dimLabel, scoreForced, scoreLikert,
  type ForcedAnswers, type LikertAnswers, type ModuleId, type ValuesAnswers, type WheelAnswers,
} from "@/lib/frameworks";
import type { VisionAnswers } from "@/lib/frameworks/vision";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [{ title: "Growth history — Together" }, { name: "description", content: "How your answers have changed over time." }] }),
  component: HistoryPage,
});

type Version = { module: ModuleId; answers: unknown; at: string; current: boolean };

async function loadHistory(): Promise<{ versions: Version[]; inProgress: ModuleId[] }> {
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) throw new Error("Not signed in");
  const [{ data: hist, error: e1 }, { data: resp, error: e2 }] = await Promise.all([
    supabase.from("assessment_history").select("module, answers, completed_at").eq("user_id", uid),
    supabase.from("assessment_responses").select("module, answers, status, updated_at").eq("user_id", uid),
  ]);
  if (e1) throw e1;
  if (e2) throw e2;
  const versions: Version[] = [
    ...(hist ?? []).map((h) => ({ module: h.module as ModuleId, answers: h.answers, at: h.completed_at, current: false })),
    ...(resp ?? []).filter((r) => r.status === "completed")
      .map((r) => ({ module: r.module as ModuleId, answers: r.answers, at: r.updated_at, current: true })),
  ].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  const inProgress = (resp ?? []).filter((r) => r.status !== "completed").map((r) => r.module as ModuleId);
  return { versions, inProgress };
}

/** One-line result for a saved version. */
function summarize(module: ModuleId, answers: unknown): string {
  const a = answers as never;
  switch (module) {
    case "values": {
      const v = a as ValuesAnswers;
      return v?.top5?.length ? v.top5.join(" · ") : "Not finished";
    }
    case "vision": {
      const v = a as VisionAnswers;
      const filled = Object.values(v?.fields ?? {}).filter((x) => x && x.trim()).length;
      return `${filled} area${filled === 1 ? "" : "s"} written`;
    }
    case "love":
    case "apology": {
      const cfg = FORCED_CONFIG[module];
      const ans = a as ForcedAnswers;
      if (!Object.keys(ans?.choices ?? {}).length) return "Not finished";
      const s = scoreForced(cfg.dims, ans.choices);
      return `${dimLabel(cfg.dims, s.primary)} & ${dimLabel(cfg.dims, s.secondary)}`;
    }
    case "money":
    case "conflict": {
      const cfg = LIKERT_CONFIG[module];
      const ans = a as LikertAnswers;
      if (!Object.keys(ans?.likert ?? {}).length) return "Not finished";
      const s = scoreLikert(cfg.dims, cfg.items, ans.likert);
      return `${dimLabel(cfg.dims, s.primary)} & ${dimLabel(cfg.dims, s.secondary)}`;
    }
    default:
      return "";
  }
}

/** What changed between the two most recent versions. */
function sinceLast(module: ModuleId, prev: unknown, last: unknown): string {
  if (module === "wheel") {
    const p = (prev as WheelAnswers).domains ?? [];
    const l = (last as WheelAnswers).domains ?? [];
    const changes = l.flatMap((d) => {
      const before = p.find((x) => x.name === d.name);
      return before && before.satisfaction !== d.satisfaction ? [`${d.name} ${before.satisfaction} → ${d.satisfaction}`] : [];
    });
    return changes.length ? changes.join(" · ") : "No change in satisfaction scores";
  }
  if (module === "values") {
    const p = new Set((prev as ValuesAnswers).top5 ?? []);
    const l = new Set((last as ValuesAnswers).top5 ?? []);
    const added = [...l].filter((v) => !p.has(v));
    const removed = [...p].filter((v) => !l.has(v));
    if (!added.length && !removed.length) return "Same top five values";
    return [added.length ? `New: ${added.join(", ")}` : "", removed.length ? `Dropped: ${removed.join(", ")}` : ""].filter(Boolean).join(" · ");
  }
  if (module === "love" || module === "apology" || module === "money" || module === "conflict") {
    const before = summarize(module, prev);
    const after = summarize(module, last);
    return before === after ? "Same leading styles" : `${before} → ${after}`;
  }
  return "";
}

function Trend({ versions }: { versions: Version[] }) {
  const names = [...new Set(versions.flatMap((v) => ((v.answers as WheelAnswers).domains ?? []).map((d) => d.name)))];
  const cols = versions;
  const valueFor = (name: string, v: Version) => ((v.answers as WheelAnswers).domains ?? []).find((d) => d.name === name)?.satisfaction;
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[32rem] text-sm">
        <thead>
          <tr className="text-left text-muted-foreground">
            <th className="py-2 pr-4 font-medium">Domain</th>
            {cols.map((v, i) => <th key={i} className="px-2 py-2 text-right font-medium">{format(new Date(v.at), "d MMM yy")}</th>)}
            <th className="py-2 pl-4 text-right font-medium">Change</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {names.map((name) => {
            const first = valueFor(name, cols[0]!);
            const last = valueFor(name, cols[cols.length - 1]!);
            const diff = first !== undefined && last !== undefined ? last - first : undefined;
            return (
              <tr key={name}>
                <td className="py-2 pr-4">{name}</td>
                {cols.map((v, i) => <td key={i} className="px-2 py-2 text-right tabular-nums">{valueFor(name, v) ?? "–"}</td>)}
                <td className="py-2 pl-4 text-right">
                  {diff === undefined ? "–" : diff > 0 ? <span className="inline-flex items-center text-success"><ArrowUp className="mr-1 h-3.5 w-3.5" />+{diff}</span>
                    : diff < 0 ? <span className="inline-flex items-center text-destructive"><ArrowDown className="mr-1 h-3.5 w-3.5" />{diff}</span>
                    : <span className="inline-flex items-center text-muted-foreground"><Minus className="mr-1 h-3.5 w-3.5" />0</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted-foreground">Satisfaction scores (1–10) for each saved version. Only your own answers are shown.</p>
    </div>
  );
}

function ModuleHistory({ module, versions, inProgress }: { module: ModuleId; versions: Version[]; inProgress: boolean }) {
  const meta = MODULES.find((m) => m.id === module)!;
  const latest = versions[versions.length - 1]!;
  const prev = versions.length > 1 ? versions[versions.length - 2]! : undefined;
  return (
    <section className="rounded-3xl bg-card p-6 shadow-soft md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">{meta.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {versions.length} saved {versions.length === 1 ? "version" : "versions"}
            {inProgress && " · a new pass is in progress"}
          </p>
        </div>
        <Link to="/assess/$module" params={{ module }} className="inline-flex items-center text-sm text-primary hover:underline">
          Open <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </div>

      {prev && (
        <p className="mt-4 rounded-2xl bg-warm px-4 py-3 text-sm">
          <span className="font-semibold">Since last time:</span> {sinceLast(module, prev.answers, latest.answers)}
        </p>
      )}

      {module === "wheel" ? (
        <Trend versions={versions} />
      ) : (
        <ol className="mt-4 space-y-3 border-l-2 border-border pl-5">
          {[...versions].reverse().map((v, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
              <div className="text-xs text-muted-foreground">
                {format(new Date(v.at), "d MMMM yyyy")}{v.current && " · current"}
              </div>
              <div className="text-sm">{summarize(module, v.answers)}</div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function HistoryPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["history"], queryFn: loadHistory });
  const byModule = (id: ModuleId) => (data?.versions ?? []).filter((v) => v.module === id);
  const withVersions = MODULE_IDS.filter((id) => byModule(id).length > 0);
  const notStarted = MODULE_IDS.filter((id) => byModule(id).length === 0);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="mr-1 h-4 w-4" /> Dashboard</Link>
        <h1 className="mt-4 text-4xl font-semibold">Growth history</h1>
        <p className="mt-2 text-muted-foreground">How your answers have changed over time. Only you can see this page.</p>

        {isLoading && <p className="mt-8 text-muted-foreground">Loading…</p>}
        {error && <p className="mt-8 text-destructive">{(error as Error).message}</p>}

        {data && withVersions.length === 0 && (
          <section className="mt-8 rounded-3xl bg-card p-8 text-center shadow-soft">
            <p className="text-lg font-semibold">Nothing to show yet</p>
            <p className="mt-2 text-sm text-muted-foreground">Complete an assessment, and your history will start here. Retaking one saves its previous answers.</p>
          </section>
        )}

        <div className="mt-8 space-y-6">
          {withVersions.map((id) => (
            <ModuleHistory key={id} module={id} versions={byModule(id)} inProgress={!!data?.inProgress.includes(id)} />
          ))}
        </div>

        {data && notStarted.length > 0 && (
          <p className="mt-8 text-sm text-muted-foreground">Not completed yet: {notStarted.map((id) => MODULES.find((m) => m.id === id)?.title).join(", ")}.</p>
        )}
      </main>
    </div>
  );
}
