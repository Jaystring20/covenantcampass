import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Minus } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import {
  MODULES,
  MODULE_IDS,
  type ModuleId,
  type ValuesAnswers,
  type WheelAnswers,
} from "@/lib/frameworks";
import { loadHistory, sinceLast, summarize, type Version } from "@/lib/growth";
import { wheelToCsv } from "@/lib/wheel";
import { PRIVACY_SHORT } from "@/lib/privacy";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({
    meta: [
      { title: "Growth history — Covenant Compass" },
      { name: "description", content: "How your answers have changed over time." },
    ],
  }),
  component: HistoryPage,
});

const AREA_COLOURS = [
  "oklch(0.54 0.14 38)",
  "oklch(0.5 0.06 245)",
  "oklch(0.55 0.11 150)",
  "oklch(0.72 0.14 75)",
  "oklch(0.55 0.2 27)",
  "oklch(0.5 0.12 300)",
  "oklch(0.6 0.1 190)",
  "oklch(0.45 0.05 110)",
];

function Trend({ versions }: { versions: Version[] }) {
  const [metric, setMetric] = useState<"satisfaction" | "importance">("satisfaction");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const names = [
    ...new Set(
      versions.flatMap((v) => ((v.answers as WheelAnswers).domains ?? []).map((d) => d.name)),
    ),
  ];
  const cols = versions;
  const valueFor = (name: string, v: Version) =>
    ((v.answers as WheelAnswers).domains ?? []).find((d) => d.name === name)?.[metric];
  const chartData = cols.map((v) => {
    const row: Record<string, string | number> = { date: format(new Date(v.at), "d MMM yy") };
    names.forEach((n) => {
      const val = valueFor(n, v);
      if (val !== undefined) row[n] = val;
    });
    return row;
  });
  const toggle = (name: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Show</span>
        {(["satisfaction", "importance"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={metric === m}
            onClick={() => setMetric(m)}
            className={
              "rounded-full px-3 py-1 capitalize " +
              (metric === m ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70")
            }
          >
            {m}
          </button>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          className="text-sm text-primary hover:underline"
          onClick={() => {
            const blob = new Blob([wheelToCsv(versions)], { type: "text/csv;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "wheel-of-life-history.csv";
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          Download my history (CSV)
        </button>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-sm">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th className="sticky left-0 z-10 bg-card py-2 pr-4 text-left font-medium">Area</th>
              {cols.map((v, i) => (
                <th key={i} className="px-2 py-2 text-right font-medium">
                  {format(new Date(v.at), "d MMM yy")}
                </th>
              ))}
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
                  <td className="sticky left-0 z-10 bg-card py-2 pr-4">{name}</td>
                  {cols.map((v, i) => (
                    <td key={i} className="px-2 py-2 text-right tabular-nums">
                      {valueFor(name, v) ?? "–"}
                    </td>
                  ))}
                  <td className="py-2 pl-4 text-right">
                    {diff === undefined ? (
                      "–"
                    ) : diff > 0 ? (
                      <span className="inline-flex items-center text-success">
                        <ArrowUp className="mr-1 h-3.5 w-3.5" />+{diff}
                      </span>
                    ) : diff < 0 ? (
                      <span className="inline-flex items-center text-destructive">
                        <ArrowDown className="mr-1 h-3.5 w-3.5" />
                        {diff}
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-muted-foreground">
                        <Minus className="mr-1 h-3.5 w-3.5" />0
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {cols.length >= 2 ? (
        <div className="mt-8">
          <p className="text-sm font-semibold">Over time ({metric}, 1 to 10)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {names.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={!hidden.has(name)}
                onClick={() => toggle(name)}
                className={
                  "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs " +
                  (hidden.has(name) ? "bg-muted text-muted-foreground" : "bg-card shadow-soft")
                }
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: AREA_COLOURS[i % AREA_COLOURS.length] }}
                />
                {name}
              </button>
            ))}
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer>
              <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                <YAxis
                  domain={[1, 10]}
                  ticks={[1, 3, 5, 7, 10]}
                  tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  width={28}
                />
                <Tooltip />
                {names.map((name, i) =>
                  hidden.has(name) ? null : (
                    <Line
                      key={name}
                      type="monotone"
                      dataKey={name}
                      stroke={AREA_COLOURS[i % AREA_COLOURS.length]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      connectNulls
                    />
                  ),
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">
          The chart over time appears after the second saved version. Retake this assessment to
          compare.
        </p>
      )}
    </div>
  );
}

function ModuleHistory({
  module,
  versions,
  inProgress,
}: {
  module: ModuleId;
  versions: Version[];
  inProgress: boolean;
}) {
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
        <Link
          to="/assess/$module"
          params={{ module }}
          className="inline-flex items-center text-sm text-primary hover:underline"
        >
          Open <ArrowRight className="ml-1 h-4 w-4" />
        </Link>
      </div>

      {prev && (
        <p className="mt-4 rounded-2xl bg-warm px-4 py-3 text-sm">
          <span className="font-semibold">Since last time:</span>{" "}
          {sinceLast(module, prev.answers, latest.answers)}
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
                {format(new Date(v.at), "d MMMM yyyy")}
                {v.current && " · current"}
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
        <Link
          to="/dashboard"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> Dashboard
        </Link>
        <h1 className="mt-4 text-4xl font-semibold">Growth history</h1>
        <p className="mt-2 text-muted-foreground">
          How your answers have changed over time. {PRIVACY_SHORT}
        </p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Link to="/journey" className="text-primary hover:underline">
            My relationships →
          </Link>
          <Link to="/practice" className="text-primary hover:underline">
            Daily practice →
          </Link>
        </p>

        {isLoading && <p className="mt-8 text-muted-foreground">Loading…</p>}
        {error && <p className="mt-8 text-destructive">{(error as Error).message}</p>}

        {data && withVersions.length === 0 && (
          <section className="mt-8 rounded-3xl bg-card p-8 text-center shadow-soft">
            <p className="text-lg font-semibold">Nothing to show yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Complete an assessment, and your history will start here. Retaking one saves its
              previous answers.
            </p>
          </section>
        )}

        <div className="mt-8 space-y-6">
          {withVersions.map((id) => (
            <ModuleHistory
              key={id}
              module={id}
              versions={byModule(id)}
              inProgress={!!data?.inProgress.includes(id)}
            />
          ))}
        </div>

        {data && notStarted.length > 0 && (
          <p className="mt-8 text-sm text-muted-foreground">
            Not completed yet:{" "}
            {notStarted.map((id) => MODULES.find((m) => m.id === id)?.title).join(", ")}.
          </p>
        )}
      </main>
    </div>
  );
}
