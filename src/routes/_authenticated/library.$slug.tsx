import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { MEDIA_LABELS, isSafeLink, youtubeEmbedUrl } from "@/lib/library";

export const Route = createFileRoute("/_authenticated/library/$slug")({
  head: () => ({
    meta: [{ title: "Library — Covenant Compass" }],
  }),
  component: ResourcePage,
});

type Detail = {
  id: string;
  title: string;
  summary: string;
  media_kind: string;
  source_type: string;
  external_url: string | null;
  creator_name: string;
  body: string | null;
};

function ResourcePage() {
  const { slug } = Route.useParams();
  const qc = useQueryClient();

  const {
    data: resource,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["library-resource", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("library_resources")
        .select("id, title, summary, media_kind, source_type, external_url, creator_name, body")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw error;
      return (data as Detail | null) ?? null;
    },
  });

  const { data: status } = useQuery({
    queryKey: ["library-progress", resource?.id],
    enabled: Boolean(resource?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("library_progress")
        .select("status")
        .eq("resource_id", resource!.id)
        .maybeSingle();
      if (error) throw error;
      return (data?.status as "started" | "completed" | undefined) ?? null;
    },
  });

  async function setStatus(next: "started" | "completed") {
    if (!resource) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("library_progress").upsert(
      {
        user_id: user.id,
        resource_id: resource.id,
        status: next,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,resource_id" },
    );
    if (error) toast.error(error.message);
    else {
      toast.success(next === "completed" ? "Marked as completed." : "Marked as started.");
      await qc.invalidateQueries({ queryKey: ["library-progress", resource.id] });
      await qc.invalidateQueries({ queryKey: ["library"] });
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/library" className="text-sm font-semibold text-primary hover:underline">
          ← Back to the library
        </Link>

        {isLoading && <p className="mt-8 text-muted-foreground">Loading…</p>}
        {error && <p className="mt-8 text-destructive">{(error as Error).message}</p>}
        {!isLoading && !error && !resource && (
          <p className="mt-8 text-muted-foreground">This teaching is not available.</p>
        )}

        {resource && (
          <article className="mt-6">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              {MEDIA_LABELS[resource.media_kind] ?? resource.media_kind}
              {resource.creator_name ? ` · ${resource.creator_name}` : ""}
            </p>
            <h1 className="mt-2 text-3xl font-semibold">{resource.title}</h1>
            {resource.summary && <p className="mt-3 text-muted-foreground">{resource.summary}</p>}

            {resource.source_type === "external" && <ExternalBlock url={resource.external_url} />}

            {resource.source_type === "hosted" && resource.body && (
              <div className="mt-6 space-y-4 leading-relaxed">
                {resource.body.split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}

            <section className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl bg-card p-5 shadow-soft">
              <span className="text-sm text-muted-foreground">
                {status === "completed"
                  ? "Completed"
                  : status === "started"
                    ? "In progress"
                    : "Not started"}
              </span>
              {status !== "completed" && (
                <Button onClick={() => void setStatus("completed")}>Mark as completed</Button>
              )}
              {!status && (
                <Button variant="outline" onClick={() => void setStatus("started")}>
                  I've started
                </Button>
              )}
            </section>
          </article>
        )}
      </main>
    </div>
  );
}

function ExternalBlock({ url }: { url: string | null }) {
  const embed = youtubeEmbedUrl(url);
  if (embed) {
    return (
      <div className="mt-6 aspect-video overflow-hidden rounded-2xl bg-black">
        <iframe
          src={embed}
          title="Video"
          className="h-full w-full"
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }
  if (isSafeLink(url)) {
    return (
      <p className="mt-6">
        <a
          href={url as string}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary hover:underline"
        >
          Open the teaching on its site
        </a>
      </p>
    );
  }
  return <p className="mt-6 text-muted-foreground">The link for this teaching is not available.</p>;
}
