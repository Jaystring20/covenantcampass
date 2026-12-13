// Learning library helpers. Pure functions so they can be tested without a browser.

export const MEDIA_LABELS: Record<string, string> = {
  video: "Video",
  audio: "Audio",
  article: "Article",
  reading: "Reading",
};

// Only https links are shown, so nothing unsafe is opened from a resource.
export function isSafeLink(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

// The YouTube video id from the common link forms, or null.
export function youtubeVideoId(url: string | null | undefined): string | null {
  if (!isSafeLink(url)) return null;
  const u = new URL(url as string);
  const host = u.hostname.replace(/^www\./, "").replace(/^m\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = u.pathname.slice(1).split("/")[0] || null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v") ?? null;
    else {
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([^/]+)/);
      id = m ? (m[2] ?? null) : null;
    }
  }
  return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
}

// The embeddable player URL, using the privacy-enhanced YouTube domain. Null for other links.
export function youtubeEmbedUrl(url: string | null | undefined): string | null {
  const id = youtubeVideoId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export type ProgressRow = { resource_id: string; status: "started" | "completed" };

// How far one person has got through a set of resources.
export function progressSummary(resourceIds: string[], rows: ProgressRow[]) {
  const byId = new Map(rows.map((r) => [r.resource_id, r.status]));
  let completed = 0;
  let started = 0;
  for (const id of resourceIds) {
    const s = byId.get(id);
    if (s === "completed") completed++;
    else if (s === "started") started++;
  }
  const total = resourceIds.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, started, percent, finished: total > 0 && completed === total };
}
