import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FORCED_CONFIG, scoreForced, dimLabel, type ForcedAnswers } from "@/lib/frameworks";
import type { ModuleProps } from "@/routes/_authenticated/assess.$module";
import { Layer2List, ProgressBar } from "./Layer2";

export function ForcedModule({ kind, initial, locked, onChange, onComplete }: ModuleProps<ForcedAnswers> & { kind: "love" | "apology" }) {
  const cfg = FORCED_CONFIG[kind];
  const [a, setA] = useState<ForcedAnswers>({ choices: initial?.choices ?? {}, dialects: initial?.dialects ?? {} });
  const answered = Object.keys(a.choices).length;
  const firstOpen = cfg.pairs.findIndex((p) => !a.choices[p.id]);
  const [idx, setIdx] = useState(firstOpen === -1 ? cfg.pairs.length : firstOpen);
  const update = (n: ForcedAnswers) => { setA(n); onChange(n); };

  const scored = useMemo(() => scoreForced(cfg.dims, a.choices), [a.choices, cfg.dims]);
  const top = [scored.primary, scored.secondary];
  const dialectQs = cfg.dialects.filter((q) => q.dim && top.includes(q.dim));

  if (idx < cfg.pairs.length) {
    const p = cfg.pairs[idx]!;
    const pick = (dim: string) => {
      if (locked) return;
      update({ ...a, choices: { ...a.choices, [p.id]: dim } });
      setIdx(idx + 1);
    };
    return (
      <div>
        <div className="mb-2 flex justify-between text-sm text-muted-foreground"><span>Part 1 · {idx + 1} of {cfg.pairs.length}</span><span>{answered} answered</span></div>
        <ProgressBar value={idx} max={cfg.pairs.length} />
        <h2 className="mt-8 text-2xl font-semibold">{cfg.prompt}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[p.a, p.b].map((o) => (
            <button key={o.dim} onClick={() => pick(o.dim)} disabled={locked}
              className={`min-h-32 rounded-2xl border-2 bg-card p-6 text-left text-lg shadow-soft transition hover:border-primary ${a.choices[p.id] === o.dim ? "border-primary bg-accent" : "border-transparent"}`}>
              {o.text}
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-between">
          <Button variant="ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Back</Button>
          {answered === cfg.pairs.length && <Button variant="outline" onClick={() => setIdx(cfg.pairs.length)}>Go to Part 2</Button>}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="rounded-2xl bg-warm p-6">
        <p className="text-sm text-muted-foreground">Your leading styles (kept private until reveal)</p>
        <p className="mt-1 font-display text-2xl font-semibold">{dimLabel(cfg.dims, scored.primary)} <span className="text-muted-foreground">&</span> {dimLabel(cfg.dims, scored.secondary)}</p>
      </div>
      <h2 className="mt-8 text-xl font-semibold">Part 2 · Your dialect</h2>
      <p className="mb-4 text-sm text-muted-foreground">Get specific about how your top styles show up.</p>
      <Layer2List questions={dialectQs} value={a.dialects} locked={locked} onPick={(q, o) => update({ ...a, dialects: { ...a.dialects, [q]: o } })} />
      {!locked && (
        <div className="mt-8 flex justify-between">
          <Button variant="ghost" onClick={() => setIdx(cfg.pairs.length - 1)}>Back to Part 1</Button>
          <Button disabled={dialectQs.some((q) => !a.dialects[q.id])} onClick={() => onComplete(a)}>Save & finish</Button>
        </div>
      )}
    </div>
  );
}
