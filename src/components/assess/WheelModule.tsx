import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DEFAULT_DOMAINS, type WheelAnswers, type WheelDomain } from "@/lib/frameworks";
import type { ModuleProps } from "@/routes/_authenticated/assess.$module";

const fresh = (): WheelDomain[] => DEFAULT_DOMAINS.map((name, i) => ({ id: `d${i}`, name, satisfaction: 5, importance: 5 }));

export function WheelModule({ initial, locked, onChange, onComplete }: ModuleProps<WheelAnswers>) {
  const [domains, setDomains] = useState<WheelDomain[]>(initial?.domains?.length ? initial.domains : fresh());
  const update = (next: WheelDomain[]) => { setDomains(next); onChange({ domains: next }); };
  const patch = (id: string, p: Partial<WheelDomain>) => update(domains.map((d) => (d.id === id ? { ...d, ...p } : d)));

  return (
    <div className="space-y-4">
      {domains.map((d) => (
        <div key={d.id} className="rounded-2xl bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <Input value={d.name} disabled={locked} onChange={(e) => patch(d.id, { name: e.target.value })} className="border-none bg-transparent px-0 font-display text-xl font-semibold shadow-none focus-visible:ring-0" />
            {!locked && domains.length > 3 && (
              <Button size="icon" variant="ghost" aria-label={`Remove ${d.name}`} onClick={() => update(domains.filter((x) => x.id !== d.id))}><Trash2 className="h-4 w-4" /></Button>
            )}
          </div>
          {(["satisfaction", "importance"] as const).map((k) => (
            <div key={k} className="mt-4">
              <div className="mb-2 flex justify-between text-sm">
                <TooltipProvider delayDuration={150}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span tabIndex={0} className="cursor-help text-muted-foreground underline decoration-dotted underline-offset-4">{k === "satisfaction" ? "How satisfied am I today?" : "How important is this to me?"}</span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">{k === "satisfaction" ? "1 means not satisfied at all. 10 means fully satisfied." : "1 means it barely matters to you. 10 means it matters most."}</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <span className="font-semibold">{d[k]}/10</span>
              </div>
              <Slider min={1} max={10} step={1} value={[d[k]]} disabled={locked} onValueChange={([v]) => patch(d.id, { [k]: v })} />
            </div>
          ))}
        </div>
      ))}
      {!locked && (
        <div className="flex flex-wrap justify-between gap-3 pt-2">
          <Button variant="outline" disabled={domains.length >= 12} onClick={() => update([...domains, { id: `c${Date.now()}`, name: "New area", satisfaction: 5, importance: 5 }])}>
            <Plus className="mr-2 h-4 w-4" /> Add custom area
          </Button>
          <Button onClick={() => onComplete({ domains: domains.filter((d) => d.name.trim()) })}>Save & finish</Button>
        </div>
      )}
    </div>
  );
}
