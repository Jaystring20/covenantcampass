// Wheel of Life helpers shared by the history view and tests. Pure functions only.

type Area = { id: string; name: string; satisfaction: number; importance: number };
export type WheelState = { domains?: Area[] } | null | undefined;

const isDefaultArea = (id: string) => /^d\d+$/.test(id);

/** The area in an earlier version that matches this one: same fixed id for defaults, otherwise same name. */
export function matchArea(list: Area[], area: Area): Area | undefined {
  return list.find(
    (x) => (isDefaultArea(area.id) && x.id === area.id) || x.name.trim() === area.name.trim(),
  );
}

/** Human-readable changes between two wheel versions, satisfaction and importance both. */
export function wheelChanges(prev: WheelState, last: WheelState): string[] {
  const before = prev?.domains ?? [];
  const after = last?.domains ?? [];
  return after.flatMap((d) => {
    const old = matchArea(before, d);
    if (!old) return [];
    const out: string[] = [];
    if (old.satisfaction !== d.satisfaction)
      out.push(`${d.name} ${old.satisfaction} → ${d.satisfaction}`);
    if (old.importance !== d.importance)
      out.push(`${d.name} importance ${old.importance} → ${d.importance}`);
    return out;
  });
}

/** One CSV row per area per saved version: date, area, satisfaction, importance. Values are quoted and escaped. */
export function wheelToCsv(versions: { at: string; answers: unknown }[]): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [["Date", "Area", "Satisfaction (1-10)", "Importance (1-10)"].map(esc).join(",")];
  for (const v of versions) {
    const domains = (v.answers as WheelState)?.domains ?? [];
    for (const d of domains) {
      rows.push([v.at.slice(0, 10), d.name, d.satisfaction, d.importance].map(esc).join(","));
    }
  }
  return rows.join("\r\n") + "\r\n";
}
