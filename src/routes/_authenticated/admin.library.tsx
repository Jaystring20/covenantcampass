import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { MEDIA_LABELS, isSafeLink } from "@/lib/library";

export const Route = createFileRoute("/_authenticated/admin/library")({
  head: () => ({ meta: [{ title: "Curate the library — Covenant Compass" }] }),
  component: AdminLibraryPage,
});

type Topic = { slug: string; name: string };
type Item = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  media_kind: string;
  source_type: string;
  status: "draft" | "submitted" | "published" | "archived";
  external_url: string | null;
  consent_granted_at: string | null;
  creator_name: string;
  body: string | null;
  library_resource_topics: { topic_slug: string }[];
};

function AdminLibraryPage() {
  const qc = useQueryClient();

  const { data: isAdmin, isLoading: checkingAdmin } = useQuery({
    queryKey: ["is-library-admin"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("is_library_admin");
      if (error) throw error;
      return Boolean(data);
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-library"],
    enabled: isAdmin === true,
    queryFn: async () => {
      const [topics, items] = await Promise.all([
        supabase.from("library_topics").select("slug, name").order("sort_order"),
        supabase
          .from("library_resources")
          .select(
            "id, slug, title, summary, media_kind, source_type, status, external_url, consent_granted_at, creator_name, body, library_resource_topics(topic_slug)",
          )
          .order("updated_at", { ascending: false }),
      ]);
      if (topics.error) throw topics.error;
      if (items.error) throw items.error;
      return {
        topics: (topics.data ?? []) as Topic[],
        items: (items.data ?? []) as unknown as Item[],
      };
    },
  });

  async function refresh() {
    await qc.invalidateQueries({ queryKey: ["admin-library"] });
    await qc.invalidateQueries({ queryKey: ["library"] });
  }

  async function setStatus(item: Item, status: Item["status"]) {
    const now = new Date().toISOString();
    const patch: { status: Item["status"]; updated_at: string; published_at?: string } = {
      status,
      updated_at: now,
    };
    if (status === "published") patch.published_at = now;
    const { error } = await supabase.from("library_resources").update(patch).eq("id", item.id);
    if (error) toast.error(error.message);
    else {
      toast.success(`Now ${status}.`);
      await refresh();
    }
  }

  async function toggleTopic(item: Item, topic: string, on: boolean) {
    const result = on
      ? await supabase
          .from("library_resource_topics")
          .insert({ resource_id: item.id, topic_slug: topic })
      : await supabase
          .from("library_resource_topics")
          .delete()
          .eq("resource_id", item.id)
          .eq("topic_slug", topic);
    if (result.error) toast.error(result.error.message);
    else await refresh();
  }

  if (checkingAdmin)
    return (
      <Shell>
        <p className="mt-8 text-muted-foreground">Checking access…</p>
      </Shell>
    );
  if (!isAdmin) {
    return (
      <Shell>
        <p className="mt-8 text-muted-foreground">This page is for library curators only.</p>
        <p className="mt-4">
          <Link to="/library" className="font-semibold text-primary hover:underline">
            Back to the library
          </Link>
        </p>
      </Shell>
    );
  }

  const queue = (data?.items ?? []).filter((i) => i.status === "submitted" || i.status === "draft");
  const live = (data?.items ?? []).filter((i) => i.status === "published");

  return (
    <Shell>
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">Curation</p>
      <h1 className="mt-2 text-3xl font-semibold">Library</h1>

      <AddOutsideSource onAdded={refresh} />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Waiting for review ({queue.length})</h2>
        {isLoading && <p className="mt-3 text-muted-foreground">Loading…</p>}
        <div className="mt-3 space-y-4">
          {queue.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              topics={data?.topics ?? []}
              onStatus={setStatus}
              onTopic={toggleTopic}
            />
          ))}
          {!isLoading && queue.length === 0 && (
            <p className="text-muted-foreground">Nothing waiting.</p>
          )}
        </div>
      </section>

      <PlaylistManager
        topics={data?.topics ?? []}
        resources={(data?.items ?? []).filter((i) => i.status === "published")}
        onChanged={refresh}
      />

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Published ({live.length})</h2>
        <div className="mt-3 space-y-4">
          {live.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              topics={data?.topics ?? []}
              onStatus={setStatus}
              onTopic={toggleTopic}
            />
          ))}
        </div>
      </section>
    </Shell>
  );
}

function ItemCard({
  item,
  topics,
  onStatus,
  onTopic,
}: {
  item: Item;
  topics: Topic[];
  onStatus: (item: Item, status: Item["status"]) => Promise<void>;
  onTopic: (item: Item, topic: string, on: boolean) => Promise<void>;
}) {
  const tagged = new Set(item.library_resource_topics.map((t) => t.topic_slug));
  const isExternal = item.source_type === "external";
  const consentOk = !isExternal || Boolean(item.consent_granted_at);
  return (
    <article className="rounded-2xl bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        <span>{MEDIA_LABELS[item.media_kind] ?? item.media_kind}</span>
        <span>· {isExternal ? "Outside source" : "Hosted"}</span>
        <span>· {item.status}</span>
        {item.creator_name && <span>· {item.creator_name}</span>}
      </div>
      <h3 className="mt-2 font-semibold">{item.title}</h3>
      {item.summary && <p className="mt-1 text-sm text-muted-foreground">{item.summary}</p>}
      {isExternal && (
        <p className="mt-2 text-sm">
          {isSafeLink(item.external_url) ? (
            <a
              href={item.external_url as string}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {item.external_url}
            </a>
          ) : (
            <span className="text-destructive">Link is not a safe https address</span>
          )}
          <span className={consentOk ? "ml-2 text-primary" : "ml-2 text-destructive"}>
            {consentOk ? "Consent recorded" : "No consent recorded: cannot publish"}
          </span>
        </p>
      )}
      {item.body && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold">Read the submission</summary>
          <p className="mt-2 whitespace-pre-line text-sm">{item.body}</p>
        </details>
      )}

      <div className="mt-4">
        <p className="text-sm font-semibold">Topics</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {topics.map((t) => (
            <label
              key={t.slug}
              className="flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm"
            >
              <input
                type="checkbox"
                checked={tagged.has(t.slug)}
                onChange={(e) => void onTopic(item, t.slug, e.target.checked)}
              />
              {t.name}
            </label>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {item.status !== "published" && (
          <Button
            onClick={() => void onStatus(item, "published")}
            disabled={!consentOk || tagged.size === 0}
            title={
              !consentOk
                ? "Record consent first"
                : tagged.size === 0
                  ? "Add at least one topic"
                  : undefined
            }
          >
            Publish
          </Button>
        )}
        {item.status === "published" && (
          <Button variant="outline" onClick={() => void onStatus(item, "archived")}>
            Take down
          </Button>
        )}
        {item.status === "submitted" && (
          <Button variant="outline" onClick={() => void onStatus(item, "draft")}>
            Send back
          </Button>
        )}
      </div>
    </article>
  );
}

function AddOutsideSource({ onAdded }: { onAdded: () => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [creator, setCreator] = useState("");
  const [summary, setSummary] = useState("");
  const [mediaKind, setMediaKind] = useState<"video" | "audio" | "article">("video");
  const [consent, setConsent] = useState(false);
  const [consentNote, setConsentNote] = useState("");
  const [busy, setBusy] = useState(false);

  const valid = title.trim() && isSafeLink(url) && creator.trim();

  async function add(publish: boolean) {
    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const slug = `${
        title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 60) || "source"
      }-${Math.random().toString(36).slice(2, 7)}`;
      const { error } = await supabase.from("library_resources").insert({
        slug,
        title: title.trim(),
        summary: summary.trim(),
        creator_name: creator.trim(),
        source_type: "external",
        media_kind: mediaKind,
        external_url: url.trim(),
        consent_granted_at: consent ? new Date().toISOString() : null,
        consent_note: consent ? consentNote.trim() || null : null,
        status: publish ? "published" : "draft",
        published_at: publish ? new Date().toISOString() : null,
        created_by: user.id,
      });
      if (error) throw error;
      toast.success(publish ? "Published." : "Saved as a draft.");
      setTitle("");
      setUrl("");
      setCreator("");
      setSummary("");
      setConsent(false);
      setConsentNote("");
      await onAdded();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 rounded-3xl bg-card p-6 shadow-soft">
      <h2 className="text-xl font-semibold">Add an outside source</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Link to a teaching hosted elsewhere, such as a YouTube video. Record the creator's consent
        before you publish.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Input label="Title" value={title} onChange={setTitle} />
        <Input label="Creator" value={creator} onChange={setCreator} />
        <Input label="Link (https)" value={url} onChange={setUrl} />
        <label className="block">
          <span className="text-sm font-semibold">Type</span>
          <select
            className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2"
            value={mediaKind}
            onChange={(e) => setMediaKind(e.target.value as "video" | "audio" | "article")}
          >
            <option value="video">Video</option>
            <option value="audio">Audio</option>
            <option value="article">Article</option>
          </select>
        </label>
        <div className="sm:col-span-2">
          <Input label="Summary" value={summary} onChange={setSummary} />
        </div>
      </div>
      <div className="mt-5 space-y-3 rounded-2xl bg-muted p-4">
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          The creator has given consent for this teaching to be linked or embedded here.
        </label>
        <Input
          label="How consent was given (for example, an email date)"
          value={consentNote}
          onChange={setConsentNote}
        />
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={() => void add(true)} disabled={!valid || !consent || busy}>
          Publish
        </Button>
        <Button variant="outline" onClick={() => void add(false)} disabled={!valid || busy}>
          Save as draft
        </Button>
      </div>
    </section>
  );
}

type PlaylistRow = {
  id: string;
  title: string;
  description: string;
  topic_slug: string | null;
  published: boolean;
  library_playlist_items: { resource_id: string; position: number }[];
};

function PlaylistManager({
  topics,
  resources,
  onChanged,
}: {
  topics: Topic[];
  resources: Item[];
  onChanged: () => Promise<void>;
}) {
  const qc = useQueryClient();
  const { data: playlists = [] } = useQuery({
    queryKey: ["admin-playlists"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("library_playlists")
        .select(
          "id, title, description, topic_slug, published, library_playlist_items(resource_id, position)",
        )
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as unknown as PlaylistRow[];
    },
  });
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [topic, setTopic] = useState("");

  async function refreshAll() {
    await qc.invalidateQueries({ queryKey: ["admin-playlists"] });
    await onChanged();
  }

  async function createPlaylist() {
    const base = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    const slug = `${base || "playlist"}-${Math.random().toString(36).slice(2, 6)}`;
    const { error } = await supabase.from("library_playlists").insert({
      slug,
      title: title.trim(),
      description: description.trim(),
      topic_slug: topic || null,
      published: false,
    });
    if (error) toast.error(error.message);
    else {
      setTitle("");
      setDescription("");
      setTopic("");
      toast.success("Playlist created. Add items, then publish it.");
      await refreshAll();
    }
  }

  async function togglePublished(p: PlaylistRow) {
    const { error } = await supabase
      .from("library_playlists")
      .update({ published: !p.published })
      .eq("id", p.id);
    if (error) toast.error(error.message);
    else await refreshAll();
  }

  async function toggleItem(p: PlaylistRow, resourceId: string, on: boolean) {
    const result = on
      ? await supabase.from("library_playlist_items").insert({
          playlist_id: p.id,
          resource_id: resourceId,
          position: p.library_playlist_items.length,
        })
      : await supabase
          .from("library_playlist_items")
          .delete()
          .eq("playlist_id", p.id)
          .eq("resource_id", resourceId);
    if (result.error) toast.error(result.error.message);
    else await refreshAll();
  }

  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">Playlists</h2>

      <div className="mt-3 rounded-2xl bg-card p-5 shadow-soft">
        <p className="text-sm font-semibold">New playlist</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Input label="Title" value={title} onChange={setTitle} />
          <label className="block">
            <span className="text-sm font-semibold">Topic</span>
            <select
              className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="">No topic</option>
              {topics.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2">
            <Input label="Description" value={description} onChange={setDescription} />
          </div>
        </div>
        <div className="mt-4">
          <Button onClick={() => void createPlaylist()} disabled={!title.trim()}>
            Create playlist
          </Button>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {playlists.map((p) => {
          const included = new Set(p.library_playlist_items.map((i) => i.resource_id));
          const cannotPublish = !p.published && included.size === 0;
          return (
            <article key={p.id} className="rounded-2xl bg-card p-5 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{p.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {p.published ? "Published" : "Not published"} · {included.size} items
                  </p>
                </div>
                <Button
                  variant={p.published ? "outline" : "default"}
                  onClick={() => void togglePublished(p)}
                  disabled={cannotPublish}
                  title={cannotPublish ? "Add at least one published resource first" : undefined}
                >
                  {p.published ? "Unpublish" : "Publish"}
                </Button>
              </div>
              <div className="mt-3 space-y-2">
                {resources.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Publish a resource first, then add it here.
                  </p>
                )}
                {resources.map((r) => (
                  <label key={r.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={included.has(r.id)}
                      onChange={(e) => void toggleItem(p, r.id, e.target.checked)}
                    />
                    {r.title}
                  </label>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Input({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input
        className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-ring"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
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
