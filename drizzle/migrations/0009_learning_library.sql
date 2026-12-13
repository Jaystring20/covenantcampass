-- Learning library: curated resources, topics, playlists, contributor submissions and progress.
-- Admin-only curation. Outside sources need recorded consent before they can be published.
-- Safe to run more than once.

-- Admins. Rows are added by hand in the SQL Editor (see the note at the end of this file).
CREATE TABLE IF NOT EXISTS public.app_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.app_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.app_admins FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_library_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.app_admins WHERE user_id = auth.uid());
$$;
GRANT EXECUTE ON FUNCTION public.is_library_admin() TO authenticated;

-- Topics, e.g. marriage, family, parenting, raising godly children.
CREATE TABLE IF NOT EXISTS public.library_topics (
  slug text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0
);

-- Resources: outside sources (linked or embedded) and hosted contributions.
CREATE TABLE IF NOT EXISTS public.library_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  source_type text NOT NULL CHECK (source_type IN ('external', 'hosted')),
  media_kind text NOT NULL CHECK (media_kind IN ('video', 'audio', 'article', 'reading')),
  external_url text,
  creator_name text NOT NULL DEFAULT '',
  body text,
  consent_granted_at timestamptz,
  consent_note text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'published', 'archived')),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Outside sources must have a link. Hosted pieces must have a body.
  CONSTRAINT external_needs_url CHECK (source_type <> 'external' OR external_url IS NOT NULL),
  CONSTRAINT hosted_needs_body CHECK (source_type <> 'hosted' OR body IS NOT NULL),
  -- Nothing outside can be published until its creator has consented.
  CONSTRAINT published_external_needs_consent CHECK (
    status <> 'published' OR source_type <> 'external' OR consent_granted_at IS NOT NULL
  )
);
CREATE INDEX IF NOT EXISTS library_resources_status_idx ON public.library_resources (status);

CREATE TABLE IF NOT EXISTS public.library_resource_topics (
  resource_id uuid NOT NULL REFERENCES public.library_resources(id) ON DELETE CASCADE,
  topic_slug text NOT NULL REFERENCES public.library_topics(slug) ON DELETE CASCADE,
  PRIMARY KEY (resource_id, topic_slug)
);

-- Playlists: curated sequences of published resources.
CREATE TABLE IF NOT EXISTS public.library_playlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  topic_slug text REFERENCES public.library_topics(slug) ON DELETE SET NULL,
  published boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.library_playlist_items (
  playlist_id uuid NOT NULL REFERENCES public.library_playlists(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.library_resources(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  PRIMARY KEY (playlist_id, resource_id)
);

-- Each person's own progress through the library. Private to them.
CREATE TABLE IF NOT EXISTS public.library_progress (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.library_resources(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('started', 'completed')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, resource_id)
);

-- Row-level security -------------------------------------------------------

ALTER TABLE public.library_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_resource_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_playlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_progress ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_topics TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_resources TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_resource_topics TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_playlists TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_playlist_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_progress TO authenticated;
GRANT ALL ON public.library_topics, public.library_resources, public.library_resource_topics,
  public.library_playlists, public.library_playlist_items, public.library_progress TO service_role;

-- Topics: everyone signed in can read; only admins change them.
DROP POLICY IF EXISTS "topics readable" ON public.library_topics;
CREATE POLICY "topics readable" ON public.library_topics FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "admins manage topics" ON public.library_topics;
CREATE POLICY "admins manage topics" ON public.library_topics FOR ALL TO authenticated
  USING (public.is_library_admin()) WITH CHECK (public.is_library_admin());

-- Resources: members see published ones, contributors see their own, admins see everything.
DROP POLICY IF EXISTS "published resources readable" ON public.library_resources;
CREATE POLICY "published resources readable" ON public.library_resources FOR SELECT TO authenticated
  USING (status = 'published' OR created_by = auth.uid() OR public.is_library_admin());

-- Contributors can submit hosted pieces only. They cannot publish or add outside sources.
DROP POLICY IF EXISTS "contributors submit hosted resources" ON public.library_resources;
CREATE POLICY "contributors submit hosted resources" ON public.library_resources FOR INSERT TO authenticated
  WITH CHECK (
    public.is_library_admin()
    OR (created_by = auth.uid() AND source_type = 'hosted' AND status IN ('draft', 'submitted'))
  );

DROP POLICY IF EXISTS "contributors edit own drafts" ON public.library_resources;
CREATE POLICY "contributors edit own drafts" ON public.library_resources FOR UPDATE TO authenticated
  USING (created_by = auth.uid() AND status IN ('draft', 'submitted'))
  WITH CHECK (created_by = auth.uid() AND source_type = 'hosted' AND status IN ('draft', 'submitted'));

DROP POLICY IF EXISTS "admins manage resources" ON public.library_resources;
CREATE POLICY "admins manage resources" ON public.library_resources FOR ALL TO authenticated
  USING (public.is_library_admin()) WITH CHECK (public.is_library_admin());

-- Resource topics follow the resource: readable with it, written by admins.
DROP POLICY IF EXISTS "resource topics readable" ON public.library_resource_topics;
CREATE POLICY "resource topics readable" ON public.library_resource_topics FOR SELECT TO authenticated
  USING (
    public.is_library_admin()
    OR EXISTS (SELECT 1 FROM public.library_resources r WHERE r.id = resource_id
      AND (r.status = 'published' OR r.created_by = auth.uid()))
  );
DROP POLICY IF EXISTS "admins manage resource topics" ON public.library_resource_topics;
CREATE POLICY "admins manage resource topics" ON public.library_resource_topics FOR ALL TO authenticated
  USING (public.is_library_admin()) WITH CHECK (public.is_library_admin());

-- Playlists: members see published ones; admins manage them.
DROP POLICY IF EXISTS "published playlists readable" ON public.library_playlists;
CREATE POLICY "published playlists readable" ON public.library_playlists FOR SELECT TO authenticated
  USING (published OR public.is_library_admin());
DROP POLICY IF EXISTS "admins manage playlists" ON public.library_playlists;
CREATE POLICY "admins manage playlists" ON public.library_playlists FOR ALL TO authenticated
  USING (public.is_library_admin()) WITH CHECK (public.is_library_admin());

DROP POLICY IF EXISTS "playlist items readable" ON public.library_playlist_items;
CREATE POLICY "playlist items readable" ON public.library_playlist_items FOR SELECT TO authenticated
  USING (
    public.is_library_admin()
    OR EXISTS (SELECT 1 FROM public.library_playlists p WHERE p.id = playlist_id AND p.published)
  );
DROP POLICY IF EXISTS "admins manage playlist items" ON public.library_playlist_items;
CREATE POLICY "admins manage playlist items" ON public.library_playlist_items FOR ALL TO authenticated
  USING (public.is_library_admin()) WITH CHECK (public.is_library_admin());

-- Progress is private to each person.
DROP POLICY IF EXISTS "own library progress only" ON public.library_progress;
CREATE POLICY "own library progress only" ON public.library_progress FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- To make someone an admin, run this once in the SQL Editor, using the email of that account:
--   insert into public.app_admins (user_id)
--   select id from auth.users where email = '<admin email>'
--   on conflict do nothing;

-- Starting topics. Safe to re-run; the admin can rename or add topics later.
INSERT INTO public.library_topics (slug, name, description, sort_order) VALUES
  ('marriage', 'Marriage', 'Building a covenant marriage that lasts.', 1),
  ('family', 'Family', 'Growing together as a household.', 2),
  ('parenting', 'Parenting', 'Guiding children with patience and clarity.', 3),
  ('raising-godly-children', 'Raising godly children', 'Forming faith and character from childhood.', 4)
ON CONFLICT (slug) DO NOTHING;
