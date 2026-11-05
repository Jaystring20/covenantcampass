import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Sparkles, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/AppHeader";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Covenant Compass — Plan your life as a couple" },
      { name: "description", content: "Each partner takes six private assessments, then you reveal your results together with guided conversation cards." },
      { property: "og:title", content: "Covenant Compass — Plan your life as a couple" },
      { property: "og:description", content: "Private assessments, a mutual reveal, and guided conversations for couples." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-warm">
      <header className="mx-auto flex h-20 max-w-5xl items-center justify-between px-4">
        <Logo />
        <Button asChild variant="ghost"><Link to="/auth">Sign in</Link></Button>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">For courting, engaged & married couples</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-tight md:text-6xl">
          Two perspectives. <em className="text-primary">One plan.</em>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Each of you completes six short assessments privately. When you're both ready, you unlock your results
          together — starting with what you share.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg"><Link to="/auth">Start your couple space</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/auth">I have an invite code</Link></Button>
        </div>
        <div className="mt-20 grid gap-6 md:grid-cols-3">
          {[
            { icon: Lock, t: "Private first", d: "Only you can see your answers. Your partner only sees whether you've started or finished." },
            { icon: Sparkles, t: "Reveal together", d: "Both of you tap Ready to Reveal. Results open at the same moment." },
            { icon: MessagesSquare, t: "Talk, don't judge", d: "Differences become gentle conversation cards with bridge ideas." },
          ].map(({ icon: I, t, d }) => (
            <div key={t} className="rounded-2xl bg-card/80 p-6 shadow-soft">
              <I className="h-6 w-6 text-primary" />
              <h3 className="mt-4 text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-16 text-xs text-muted-foreground">Covenant Compass is not counseling or financial advice. If you're facing serious challenges, please reach out to a qualified professional.</p>
      </main>
    </div>
  );
}
