import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { MODULE_IDS, type ModuleId } from "@/lib/frameworks";

export type Status = "not_started" | "in_progress" | "completed";

export const coupleQuery = queryOptions({
  queryKey: ["couple"],
  queryFn: async () => {
    const { data: u } = await supabase.auth.getUser();
    const user = u.user;
    if (!user) throw new Error("Not signed in");
    const { data: me } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    const { data: membership } = await supabase.from("couple_members").select("*").eq("user_id", user.id).maybeSingle();
    if (!membership) return { user, me, couple: null, members: [], partner: null, partnerProfile: null, myMember: null };
    const [{ data: couple }, { data: members }] = await Promise.all([
      supabase.from("couples").select("*").eq("id", membership.couple_id).single(),
      supabase.from("couple_members").select("*").eq("couple_id", membership.couple_id),
    ]);
    const partner = (members ?? []).find((m) => m.user_id !== user.id) ?? null;
    const { data: partnerProfile } = partner
      ? await supabase.from("profiles").select("*").eq("id", partner.user_id).maybeSingle()
      : { data: null };
    return { user, me, couple, members: members ?? [], partner, partnerProfile, myMember: membership };
  },
  refetchInterval: 5000,
});

export const progressQuery = queryOptions({
  queryKey: ["progress"],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("couple_progress");
    if (error) throw error;
    return data ?? [];
  },
  refetchInterval: 4000,
});

export function statusFor(rows: { user_id: string; module: string; status: string }[], userId: string | undefined, module: string): Status {
  const r = rows.find((x) => x.user_id === userId && x.module === module);
  return (r?.status as Status) ?? "not_started";
}

export function completedCount(rows: { user_id: string; status: string }[], userId?: string) {
  return rows.filter((r) => r.user_id === userId && r.status === "completed").length;
}
export const TOTAL_MODULES = MODULE_IDS.length;

/** Load + autosave my own private responses for a module. */
export function useMyResponse<T>(module: ModuleId, userId: string | undefined) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["response", module, userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("assessment_responses").select("*").eq("user_id", userId!).eq("module", module).maybeSingle();
      if (error) throw error;
      return data as null | { answers: T; status: string };
    },
  });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<{ answers: T; status: string } | null>(null);

  const flush = useCallback(async () => {
    if (!pending.current || !userId) return;
    const payload = pending.current;
    pending.current = null;
    const { error } = await supabase.from("assessment_responses").upsert({
      user_id: userId, module, answers: payload.answers as never, status: payload.status,
    });
    if (error) throw error;
    qc.invalidateQueries({ queryKey: ["progress"] });
  }, [userId, module, qc]);

  const save = useCallback((answers: T, status: "in_progress" | "completed" = "in_progress") => {
    pending.current = { answers, status };
    if (timer.current) clearTimeout(timer.current);
    if (status === "completed") return flush();
    timer.current = setTimeout(() => void flush().catch(() => {}), 600);
    return Promise.resolve();
  }, [flush]);

  useEffect(() => () => { void flush().catch(() => {}); }, [flush]);
  return { ...q, save, flush };
}
