import { VISION_EXAMPLES } from "@/lib/frameworks/guides";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { STRENGTH_MAX, STRENGTH_MIN, STRENGTH_OPTIONS, VISION_FIELDS, visionComplete, type VisionAnswers } from "@/lib/frameworks/vision";
import type { ModuleProps } from "@/routes/_authenticated/assess.$module";
import { cn } from "@/lib/utils";

export function VisionModule({ initial, locked, onChange, onComplete }: ModuleProps<VisionAnswers>) {
  const [a, setA] = useState<VisionAnswers>(initial ?? { fields: {}, strengths: [] });
  const update = (next: VisionAnswers) => { setA(next); onChange(next); };
  const toggle = (s: string) => {
    const has = a.strengths.includes(s);
    if (!has && a.strengths.length >= STRENGTH_MAX) return;
    update({ ...a, strengths: has ? a.strengths.filter((x) => x !== s) : [...a.strengths, s] });
  };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Part 1 · My personal vision</h2>
        <p className="text-sm text-muted-foreground">Know yourself first. Answer at least three.</p>
        {VISION_FIELDS.map((f) => (
          <div key={f.id} className="rounded-2xl bg-card p-5 shadow-soft">
            <label className="font-display text-lg font-semibold" htmlFor={f.id}>{f.label}</label>
            <p className="text-sm text-muted-foreground">{f.hint}</p>
            {VISION_EXAMPLES[f.id] && <p className="mt-1 text-xs italic text-muted-foreground">For example: {VISION_EXAMPLES[f.id]}</p>}
            <Textarea id={f.id} className="mt-3" rows={3} disabled={locked} value={a.fields[f.id] ?? ""}
              onChange={(e) => update({ ...a, fields: { ...a.fields, [f.id]: e.target.value } })} />
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Part 2 · Strengths I see in my partner</h2>
        <p className="text-sm text-muted-foreground">Pick {STRENGTH_MIN}–{STRENGTH_MAX}. They'll see these at the reveal.</p>
        <div className="flex flex-wrap gap-2">
          {STRENGTH_OPTIONS.map((s) => (
            <button key={s} type="button" disabled={locked} onClick={() => toggle(s)}
              className={cn("rounded-full border px-4 py-2 text-sm transition", a.strengths.includes(s) ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted")}>{s}</button>
          ))}
        </div>
        <Textarea rows={3} disabled={locked} placeholder="A moment when I saw this in you…" value={a.strengthNote ?? ""}
          onChange={(e) => update({ ...a, strengthNote: e.target.value })} />
      </section>

      {!locked && (
        <div className="flex justify-end">
          <Button disabled={!visionComplete(a)} onClick={() => onComplete(a)}>Save & finish</Button>
        </div>
      )}
    </div>
  );
}
