-- Daily and weekly practice check-ins. Private to each person, like assessment answers.
-- Safe to run more than once.
CREATE TABLE IF NOT EXISTS public.practice_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  check_date date NOT NULL,
  practice_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, check_date, practice_key)
);

CREATE INDEX IF NOT EXISTS practice_checkins_user_date_idx ON public.practice_checkins (user_id, check_date DESC);

ALTER TABLE public.practice_checkins ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON public.practice_checkins TO authenticated;
GRANT ALL ON public.practice_checkins TO service_role;

DROP POLICY IF EXISTS "own practice only" ON public.practice_checkins;
CREATE POLICY "own practice only" ON public.practice_checkins FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
