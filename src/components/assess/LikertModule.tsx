import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { LIKERT_CONFIG, LIKERT_LABELS, scoreLikert, dimLabel, type LikertAnswers } from "@/lib/frameworks";
import type { ModuleProps } from "@/routes/_authenticated/assess.$module";
import { cn } from "@/lib/utils";
import { Layer2List, ProgressBar } from "./Layer2";

export function LikertModule({ kind, initial, locked, onChange, onComplete }: ModuleProps<LikertAnswers> & { kind: "money" | "conflict" }) {
  const cfg = LIKERT_CONFIG[kind];
  const [a, setA] = useState<LikertAnswers>({ likert: initial?.likert ?? {}, layer2: initial?.layer2 ?? {} });
  const [part, setPart] = useState<1 | 2>(Object.keys(initial?.layer2 ?? {}).length ? 2 : 1);
  const update = (n: LikertAnswers) => { setA(n); onChange(n); };
  const answered = cfg.items.filter((i) => a.likert[i.id]).length;
  const scored = useMemo(() => scoreLikert(cfg.dims, cfg.items, a.likert), [a.likert, cfg]);
  const l2 = cfg.l2Mode === "all" ? cfg.l2 : cfg.l2.filter((q) => q.dim && [scored.primary, scored.secondary].includes(q.dim));

  if (part === 1)
    return (
      <div>
        <div className="mb-2 flex justify-between text-sm text-muted-foreground"><span>Part 1 · How much do you agree?</span><span>{answered}/{cfg.items.length}</span></div>
        <ProgressBar value={answered} max={cfg.items.length} />
        <div className="mt-6 space-y-3">
          {cfg.items.map((it, n) => (
            <div key={it.id} className="rounded-2xl bg-card p-5 shadow-soft">
              <p className="font-medium"><span className="mr-2 text-muted-foreground">{n + 1}.</span>{it.text}</p>
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {LIKERT_LABELS.map((label, i) => (
                  <button key={label} disabled={locked} title={label} onClick={() => update({ ...a, likert: { ...a.likert, [it.id]: i + 1 } })}
                    className={cn("rounded-lg border px-1 py-2 text-[11px] leading-tight transition sm:text-xs",
                      a.likert[it.id] === i + 1 ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted")}>{label}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <Button disabled={answered < cfg.items.length} onClick={() => setPart(2)}>Next: {cfg.l2Title.toLowerCase()}</Button>
        </div>
      </div>
    );

  return (
    <div>
      <div className="rounded-2xl bg-warm p-6">
        <p className="text-sm text-muted-foreground">Your leading styles (kept private until reveal)</p>
        <p className="mt-1 font-display text-2xl font-semibold">{dimLabel(cfg.dims, scored.primary)} <span className="text-muted-foreground">&</span> {dimLabel(cfg.dims, scored.secondary)}</p>
      </div>
      <h2 className="mb-4 mt-8 text-xl font-semibold">Part 2 · {cfg.l2Title}</h2>
      <Layer2List questions={l2} value={a.layer2} locked={locked} onPick={(q, o) => update({ ...a, layer2: { ...a.layer2, [q]: o } })} />
      {!locked && (
        <div className="mt-8 flex justify-between">
          <Button variant="ghost" onClick={() => setPart(1)}>Back to Part 1</Button>
          <Button disabled={l2.some((q) => !a.layer2[q.id])} onClick={() => onComplete(a)}>Save & finish</Button>
        </div>
      )}
    </div>
  );
}
