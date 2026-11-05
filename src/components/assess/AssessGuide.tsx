import { ChevronDown, Lightbulb } from "lucide-react";
import { ASSESS_GUIDE } from "@/lib/frameworks/guides";
import type { ModuleId } from "@/lib/frameworks";

export function AssessGuide({ module }: { module: ModuleId }) {
  const g = ASSESS_GUIDE[module];
  return (
    <details className="group mt-6 rounded-2xl bg-warm p-5 shadow-soft">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">
        <span className="flex items-center gap-2"><Lightbulb className="h-4 w-4 text-primary" aria-hidden="true" /> How to answer</span>
        <ChevronDown className="h-5 w-5 text-muted-foreground transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        {g.how.map((step) => <li key={step}>{step}</li>)}
      </ul>
      <div className="mt-4 rounded-xl bg-card p-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Example</p>
        <p className="mt-1 text-muted-foreground">{g.example}</p>
      </div>
    </details>
  );
}
