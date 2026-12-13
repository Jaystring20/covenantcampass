CREATE FUNCTION expect_ok(label text, q text) RETURNS void LANGUAGE plpgsql AS $f$
BEGIN
  EXECUTE q;
  RAISE NOTICE 'PASS (allowed) %', label;
END $f$;
CREATE FUNCTION expect_fail(label text, q text) RETURNS void LANGUAGE plpgsql AS $f$
BEGIN
  BEGIN
    EXECUTE q;
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'PASS (blocked) %: %', label, left(SQLERRM, 90);
    RETURN;
  END;
  RAISE EXCEPTION 'FAIL (was allowed) %', label;
END $f$;
CREATE FUNCTION expect_rows(label text, q text, want bigint) RETURNS void LANGUAGE plpgsql AS $f$
DECLARE got bigint;
BEGIN
  EXECUTE 'SELECT count(*) FROM (' || q || ') s' INTO got;
  IF got = want THEN RAISE NOTICE 'PASS (rows=%) %', got, label;
  ELSE RAISE EXCEPTION 'FAIL % : got % rows, want %', label, got, want; END IF;
END $f$;

-- Seed as the database owner: one admin.
INSERT INTO public.app_admins (user_id) VALUES ('00000000-0000-0000-0000-000000000001');

-- ADMIN -----------------------------------------------------------------
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT expect_ok('admin adds a published outside source with consent',
 $$INSERT INTO public.library_resources (id, slug, title, source_type, media_kind, external_url, creator_name, consent_granted_at, consent_note, status, created_by, published_at)
   VALUES ('aaaaaaaa-0000-0000-0000-000000000001','ext-talk','Talk on listening','external','video','https://www.youtube.com/watch?v=abc','Creator A', now(), 'Emailed permission', 'published', '00000000-0000-0000-0000-000000000001', now())$$);
SELECT expect_fail('admin cannot publish an outside source without consent',
 $$INSERT INTO public.library_resources (slug, title, source_type, media_kind, external_url, status, created_by)
   VALUES ('ext-no-consent','No consent','external','video','https://youtu.be/xyz','published','00000000-0000-0000-0000-000000000001')$$);
SELECT expect_ok('admin keeps an outside draft without consent',
 $$INSERT INTO public.library_resources (slug, title, source_type, media_kind, external_url, status, created_by)
   VALUES ('ext-draft','Draft outside','external','video','https://youtu.be/draft','draft','00000000-0000-0000-0000-000000000001')$$);
SELECT expect_ok('admin creates a new topic', $$INSERT INTO public.library_topics (slug,name) VALUES ('stewardship','Stewardship')$$);
SELECT expect_ok('admin creates a playlist', $$INSERT INTO public.library_playlists (slug,title,published) VALUES ('marriage-start','Starting a marriage well', true)$$);
RESET ROLE;

-- CONTRIBUTOR ------------------------------------------------------------
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
SELECT expect_ok('contributor submits a hosted piece as a draft',
 $$INSERT INTO public.library_resources (id, slug, title, source_type, media_kind, body, creator_name, status, created_by)
   VALUES ('bbbbbbbb-0000-0000-0000-000000000001','hosted-one','Parenting in grace','hosted','article','Hosted body text','Contributor B','draft','00000000-0000-0000-0000-000000000002')$$);
SELECT expect_ok('contributor submits for review',
 $$UPDATE public.library_resources SET status='submitted' WHERE id='bbbbbbbb-0000-0000-0000-000000000001'$$);
SELECT expect_fail('contributor cannot publish their own piece',
 $$UPDATE public.library_resources SET status='published' WHERE id='bbbbbbbb-0000-0000-0000-000000000001'$$);
SELECT expect_fail('contributor cannot add an outside source',
 $$INSERT INTO public.library_resources (slug,title,source_type,media_kind,external_url,status,created_by)
   VALUES ('sneaky','Sneaky','external','video','https://youtube.com/x','draft','00000000-0000-0000-0000-000000000002')$$);
SELECT expect_fail('contributor cannot submit as someone else',
 $$INSERT INTO public.library_resources (slug,title,source_type,media_kind,body,status,created_by)
   VALUES ('impersonate','Impersonation','hosted','article','x','draft','00000000-0000-0000-0000-000000000001')$$);
SELECT expect_fail('contributor cannot manage playlists',
 $$INSERT INTO public.library_playlists (slug,title,published) VALUES ('mine','Mine', true)$$);
SELECT expect_fail('contributor cannot read the admin list',
 $$SELECT user_id FROM public.app_admins$$);
RESET ROLE;

-- MEMBER -----------------------------------------------------------------
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
SELECT expect_rows('member sees only published resources (drafts and submissions hidden)',
 $$SELECT id FROM public.library_resources$$, 1);
SELECT expect_rows('member sees the published playlist', $$SELECT id FROM public.library_playlists$$, 1);
SELECT expect_rows('member sees the 4 seeded topics plus the new one', $$SELECT slug FROM public.library_topics$$, 5);
SELECT expect_ok('member records progress on a resource',
 $$INSERT INTO public.library_progress (user_id, resource_id, status) VALUES ('00000000-0000-0000-0000-000000000003','aaaaaaaa-0000-0000-0000-000000000001','started')$$);
SELECT expect_fail('member cannot record progress for someone else',
 $$INSERT INTO public.library_progress (user_id, resource_id, status) VALUES ('00000000-0000-0000-0000-000000000001','aaaaaaaa-0000-0000-0000-000000000001','completed')$$);
SELECT expect_fail('member cannot read the admin list', $$SELECT user_id FROM public.app_admins$$);
SELECT expect_fail('member cannot publish a resource',
 $$INSERT INTO public.library_resources (slug,title,source_type,media_kind,body,status,created_by)
   VALUES ('member-post','Member post','hosted','article','x','published','00000000-0000-0000-0000-000000000003')$$);
RESET ROLE;

-- Progress privacy: the contributor cannot see the member's progress.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
SELECT expect_rows('contributor cannot see another person''s progress', $$SELECT * FROM public.library_progress$$, 0);
RESET ROLE;

-- ADMIN publishes the contributor's piece after review.
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT expect_ok('admin publishes a hosted piece after review',
 $$UPDATE public.library_resources SET status='published', published_at=now() WHERE id='bbbbbbbb-0000-0000-0000-000000000001'$$);
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
SELECT expect_rows('member now sees both published pieces', $$SELECT id FROM public.library_resources$$, 2);
RESET ROLE;
\echo ALL RLS CHECKS FINISHED
