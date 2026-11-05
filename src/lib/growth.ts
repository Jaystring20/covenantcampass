import { supabase } from "@/integrations/supabase/client";
import {
  FORCED_CONFIG, LIKERT_CONFIG, dimLabel, scoreForced, scoreLikert,
  type ForcedAnswers, type LikertAnswers, type ModuleId, type ValuesAnswers, type WheelAnswers,
} from "@/lib/frameworks";
import type { VisionAnswers } from "@/lib/frameworks/vision";

export type Version = { module: ModuleId; answers: unknown; at: string; current: boolean };

export async function loadHistory(): Promise<{ versions: Version[]; inProgress: ModuleId[] }> {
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
export function summarize(module: ModuleId, answers: unknown): string {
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
export function sinceLast(module: ModuleId, prev: unknown, last: unknown): string {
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

