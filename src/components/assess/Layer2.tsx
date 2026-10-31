import type { Layer2Q } from "@/lib/frameworks";
import { cn } from "@/lib/utils";

export function Layer2List({ questions, value, locked, onPick }: {
  questions: Layer2Q[]; value: Record<string, string>; locked: boolean; onPick: (qid: string, oid: string) => void;
}) {
  return (
    <div className="space-y-4">
      {questions.map((q) => (
        <div key={q.id} className="rounded-2xl bg-card p-5 shadow-soft">
          <p className="font-medium">{q.text}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => (
              <button key={o.id} disabled={locked} onClick={() => onPick(q.id, o.id)}
                className={cn("rounded-xl border px-4 py-3 text-left text-sm transition",
                  value[q.id] === o.id ? "border-primary bg-accent font-medium" : "border-border hover:bg-muted")}>{o.label}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-muted">
      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}
