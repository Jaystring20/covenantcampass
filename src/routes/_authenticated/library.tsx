import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { supabase } from "@/integrations/supabase/client";
import { MEDIA_LABELS, progressSummary, type ProgressRow } from "@/lib/library";

export const Route = createFileRoute("/_authenticated/library")({
  head: () => ({
    meta: [
      { title: "Learning library — Covenant Compass" },
      {
        name: "description",
        content: "Curated teaching on marriage, family and raising children in faith.",
      },
    ],
  }),
  component: LibraryPage,
});

type Topic = { slug: string; name: string; description: string; sort_order: number };
type Resource = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  media_kind: string;
  source_type: string;
  creator_name: string;
  library_resource_topics: { topic_slug: string }[];
};
type Playlist = {
  id: string;
  slug: string;
  title: string;
  description: string;
  topic_slug: string | null;
  library_playlist_items: { resource_id: string; position: number }[];
};

function LibraryPage() {
  const [topic, setTopic] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["library"],
    queryFn: async () => {
      const [topics, resources, playlists, progress] = await Promise.all([
        supabase
          .from("library_topics")
          .select("slug, name, description, sort_order")
          .order("sort_order"),
        supabase
          .from("library_resources")
          .select(
            "id, slug, title, summary, media_kind, source_type, creator_name, library_resource_topics(topic_slug)",
          )
          .eq("status", "published")
          .order("published_at", { ascending: false }),
        supabase
          .from("library_playlists")
          .select(
            "id, slug, title, description, topic_slug, library_playlist_items(resource_id, position)",
          )
          .eq("published", true)
          .order("sort_order"),
        supabase.from("library_progress").select("resource_id, status"),
      ]);
      for (const r of [topics, resources, playlists, progress]) if (r.error) throw r.error;
      return {
        topics: (topics.data ?? []) as Topic[],
        resources: (resources.data ?? []) as unknown as Resource[],
        playlists: (playlists.data ?? []) as unknown as Playlist[],
        progress: (progress.data ?? []) as ProgressRow[],
      };
    },
  });

  const visibleResources = useMemo(() => {
    if (!data) return [];
    if (!topic) return data.resources;
    return data.resources.filter((r) =>
      r.library_resource_topics.some((t) => t.topic_slug === topic),
    );
  }, [data, topic]);

  if (isLoading)
    return (
      <Shell>
        <p className="mt-8 text-muted-foreground">Loading…</p>
      </Shell>
    );
  if (error || !data) {
    return (
      <Shell>
        <p className="mt-8 text-destructive">
          {(error as Error | null)?.message ?? "Could not load the library."}
        </p>
      </Shell>
    );
  }

  const allIds = data.resources.map((r) => r.id);
  const overall = progressSummary(allIds, data.progress);
  const titleById = new Map(data.resources.map((r) => [r.id, r]));

  return (
    <Shell>
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">
        Learning library
      </p>
      <h1 className="mt-2 text-4xl font-semibold">Grow together</h1>
      <p className="mt-2 text-muted-foreground">
        Teaching on marriage, family and raising children in faith. Choose a topic or start a
        playlist.
      </p>

      <section className="mt-6 rounded-3xl bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">Your progress</span>
          <span className="text-muted-foreground">
            {overall.completed} of {overall.total} completed
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${overall.percent}%` }}
          />
        </div>
      </section>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Topics">
        <TopicChip active={topic === null} onClick={() => setTopic(null)} label="All" />
        {data.topics.map((t) => (
          <TopicChip
            key={t.slug}
            active={topic === t.slug}
            onClick={() => setTopic(t.slug)}
            label={t.name}
          />
        ))}
      </nav>

      {data.playlists.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Playlists</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {data.playlists
              .filter((p) => !topic || p.topic_slug === topic)
              .map((p) => {
                const ids = p.library_playlist_items
                  .slice()
                  .sort((a, b) => a.position - b.position)
                  .map((i) => i.resource_id);
                const s = progressSummary(ids, data.progress);
                return (
                  <article key={p.id} className="rounded-2xl bg-card p-5 shadow-soft">
                    <h3 className="font-semibold">{p.title}</h3>
                    {p.description && (
                      <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                    )}
                    <p className="mt-3 text-xs text-muted-foreground">
                      {s.total} {s.total === 1 ? "item" : "items"}
                      {s.finished
                        ? " · Completed"
                        : s.completed > 0
                          ? ` · ${s.completed} done`
                          : ""}
                    </p>
                    <ol className="mt-3 space-y-1 text-sm">
                      {ids.map((id) => {
                        const r = titleById.get(id);
                        if (!r) return null;
                        return (
                          <li key={id}>
                            <Link
                              to="/library/$slug"
                              params={{ slug: r.slug }}
                              className="hover:underline"
                            >
                              {r.title}
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </article>
                );
              })}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Resources</h2>
        {visibleResources.length === 0 ? (
          <p className="mt-3 text-muted-foreground">Nothing published in this topic yet.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {visibleResources.map((r) => {
              const status = data.progress.find((p) => p.resource_id === r.id)?.status;
              return (
                <Link
                  key={r.id}
                  to="/library/$slug"
                  params={{ slug: r.slug }}
                  className="block rounded-2xl bg-card p-5 shadow-soft transition hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
                    <span>{MEDIA_LABELS[r.media_kind] ?? r.media_kind}</span>
                    {r.creator_name && <span>· {r.creator_name}</span>}
                    {status === "completed" && <span className="text-primary">· Completed</span>}
                    {status === "started" && <span className="text-primary">· In progress</span>}
                  </div>
                  <h3 className="mt-2 font-semibold">{r.title}</h3>
                  {r.summary && <p className="mt-1 text-sm text-muted-foreground">{r.summary}</p>}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <p className="mt-10 text-sm">
        <Link to="/library/submit" className="font-semibold text-primary hover:underline">
          Share a teaching you've written
        </Link>
      </p>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">{children}</main>
    </div>
  );
}

function TopicChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        "rounded-full px-4 py-2 text-sm transition " +
        (active ? "bg-primary text-primary-foreground" : "bg-card shadow-soft hover:bg-muted")
      }
    >
      {label}
    </button>
  );
}
