import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/library/submit")({
  head: () => ({
    meta: [
      { title: "Share a teaching — Covenant Compass" },
      {
        name: "description",
        content: "Submit your own teaching for review by the Covenant Compass team.",
      },
    ],
  }),
  component: SubmitPage,
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function SubmitPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [creator, setCreator] = useState("");
  const [mediaKind, setMediaKind] = useState<"article" | "reading">("article");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  const canSubmit = title.trim().length > 2 && body.trim().length > 40 && creator.trim().length > 0;

  async function submit(asDraft: boolean) {
    setBusy(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const slug = `${slugify(title) || "teaching"}-${Math.random().toString(36).slice(2, 7)}`;
      const { error } = await supabase.from("library_resources").insert({
        slug,
        title: title.trim(),
        summary: summary.trim(),
        creator_name: creator.trim(),
        source_type: "hosted",
        media_kind: mediaKind,
        body: body.trim(),
        status: asDraft ? "draft" : "submitted",
        created_by: user.id,
      });
      if (error) throw error;
      toast.success(asDraft ? "Saved as a draft." : "Sent for review. Thank you.");
      await navigate({ to: "/library" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/library" className="text-sm font-semibold text-primary hover:underline">
          ← Back to the library
        </Link>
        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-primary">
          Contribute
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Share a teaching</h1>
        <p className="mt-2 text-muted-foreground">
          Write something that helps couples or families grow in faith. The team reviews every
          submission before it appears in the library. Topics are added during review.
        </p>

        <div className="mt-8 space-y-5">
          <Field label="Title">
            <input
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
            />
          </Field>
          <Field label="Your name (as it should appear)">
            <input
              className={inputClass}
              value={creator}
              onChange={(e) => setCreator(e.target.value)}
              maxLength={80}
            />
          </Field>
          <Field label="Short summary">
            <input
              className={inputClass}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              maxLength={220}
            />
          </Field>
          <Field label="Type">
            <select
              className={inputClass}
              value={mediaKind}
              onChange={(e) => setMediaKind(e.target.value as "article" | "reading")}
            >
              <option value="article">Article</option>
              <option value="reading">Reading</option>
            </select>
          </Field>
          <Field label="Your teaching">
            <textarea
              className={inputClass + " min-h-[220px]"}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Separate paragraphs with a blank line."
            />
          </Field>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => void submit(false)} disabled={!canSubmit || busy}>
            Send for review
          </Button>
          <Button variant="outline" onClick={() => void submit(true)} disabled={!canSubmit || busy}>
            Save as draft
          </Button>
        </div>
        {!canSubmit && (
          <p className="mt-3 text-sm text-muted-foreground">
            Add a title, your name and at least a short teaching to continue.
          </p>
        )}
      </main>
    </div>
  );
}

const inputClass =
  "mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-ring";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}
