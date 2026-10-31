import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SHORTLIST_MAX, SHORTLIST_MIN, VALUES_POOL, type ValuesAnswers } from "@/lib/frameworks";
import type { ModuleProps } from "@/routes/_authenticated/assess.$module";
import { cn } from "@/lib/utils";

export function ValuesModule({ initial, locked, onChange, onComplete }: ModuleProps<ValuesAnswers>) {
  const [shortlist, setShortlist] = useState<string[]>(initial?.shortlist ?? []);
  const [top5, setTop5] = useState<string[]>(initial?.top5 ?? []);
  const [stage, setStage] = useState<1 | 2>(initial?.top5?.length ? 2 : 1);
  const commit = (s: string[], t: string[]) => { setShortlist(s); setTop5(t); onChange({ shortlist: s, top5: t }); };

  if (stage === 1)
    return (
      <div>
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Step 1 · Shortlist {SHORTLIST_MIN}–{SHORTLIST_MAX} values</h2>
          <span className="text-sm text-muted-foreground">{shortlist.length} selected</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {VALUES_POOL.map((v) => {
            const on = shortlist.includes(v);
            return (
              <button key={v} disabled={locked || (!on && shortlist.length >= SHORTLIST_MAX)}
                onClick={() => commit(on ? shortlist.filter((x) => x !== v) : [...shortlist, v], top5.filter((x) => x !== v || !on))}
                className={cn("rounded-full border px-4 py-2 text-sm transition disabled:opacity-40",
                  on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted")}>{v}</button>
            );
          })}
        </div>
        <div className="mt-8 flex justify-end">
          <Button disabled={shortlist.length < SHORTLIST_MIN} onClick={() => setStage(2)}>Next: rank your top 5</Button>
        </div>
      </div>
    );

  const move = (i: number, dir: -1 | 1) => { const t = [...top5]; [t[i], t[i + dir]] = [t[i + dir]!, t[i]!]; commit(shortlist, t); };
  return (
    <div>
      <h2 className="text-xl font-semibold">Step 2 · Pick and order your top 5</h2>
      <p className="mt-1 text-sm text-muted-foreground">Tap values in the order they matter most. Use the arrows to adjust.</p>
      <ol className="mt-5 space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <li key={i} className="flex items-center gap-3 rounded-xl bg-card p-3 shadow-soft">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent font-display font-semibold">{i + 1}</span>
            <span className="flex-1 font-medium">{top5[i] ?? <span className="text-muted-foreground">—</span>}</span>
            {top5[i] && !locked && (
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" disabled={i === top5.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => commit(shortlist, top5.filter((x) => x !== top5[i]))}>Remove</Button>
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap gap-2">
        {shortlist.filter((v) => !top5.includes(v)).map((v) => (
          <button key={v} disabled={locked || top5.length >= 5} onClick={() => commit(shortlist, [...top5, v])}
            className="rounded-full border border-border bg-card px-4 py-2 text-sm hover:bg-muted disabled:opacity-40">{v}</button>
        ))}
      </div>
      {!locked && (
        <div className="mt-8 flex justify-between">
          <Button variant="outline" onClick={() => setStage(1)}>Back to shortlist</Button>
          <Button disabled={top5.length !== 5} onClick={() => onComplete({ shortlist, top5 })}>Save & finish</Button>
        </div>
      )}
    </div>
  );
}
