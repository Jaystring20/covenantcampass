-- Individual history and relationship outcomes.
--
-- A couple space is shared. Each person's own history is private to them.
-- When a relationship ends, each person keeps a private record of it, including
-- their own completed assessments at that point. Nothing is visible to a new
-- partner unless the owner explicitly shares that record into the new space,
-- and the share can be revoked.
--
-- Safe to run more than once.

-- 1. Outcome on the couple space
ALTER TABLE public.couples ADD COLUMN IF NOT EXISTS outcome text NOT NULL DEFAULT 'active';
ALTER TABLE public.couples ADD COLUMN IF NOT EXISTS ended_at timestamptz;
ALTER TABLE public.couples DROP CONSTRAINT IF EXISTS couples_outcome_check;
ALTER TABLE public.couples ADD CONSTRAINT couples_outcome_check
  CHECK (outcome IN ('active','ended_clarity','ended_mutual','ended_other'));

-- 2. Private relationship history (one row per person per relationship)
CREATE TABLE IF NOT EXISTS public.relationship_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  couple_id uuid NOT NULL,
  partner_name text NOT NULL DEFAULT 'Partner',
  stage text NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('ended_clarity','ended_mutual','ended_other')),
  started_at timestamptz NOT NULL,
  ended_at timestamptz NOT NULL,
  snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,   -- {module: {answers, completed_at}} at the time it ended
  reflection text NOT NULL DEFAULT '',           -- the owner's private lessons, editable by them only
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS relationship_history_user_couple_key
  ON public.relationship_history (user_id, couple_id);

-- 3. Consent: an explicit, revocable share of one relationship record into a couple space
CREATE TABLE IF NOT EXISTS public.history_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  relationship_id uuid NOT NULL REFERENCES public.relationship_history(id) ON DELETE CASCADE,
  couple_id uuid NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS history_shares_active_key
  ON public.history_shares (relationship_id, couple_id) WHERE revoked_at IS NULL;

ALTER TABLE public.relationship_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.history_shares ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE ON public.relationship_history TO authenticated;
GRANT SELECT ON public.history_shares TO authenticated;
GRANT ALL ON public.relationship_history, public.history_shares TO service_role;

-- Owners read their own records. A partner in the couple space can read a record only while it is actively shared into that space.
DROP POLICY IF EXISTS "own relationship history" ON public.relationship_history;
CREATE POLICY "own relationship history" ON public.relationship_history FOR SELECT TO authenticated
  USING (user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.history_shares s
               WHERE s.relationship_id = relationship_history.id
                 AND s.revoked_at IS NULL
                 AND s.couple_id = public.my_couple_id()));

-- Only the owner can edit their private reflection on a past relationship.
DROP POLICY IF EXISTS "edit own reflection" ON public.relationship_history;
CREATE POLICY "edit own reflection" ON public.relationship_history FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "view own shares or shares into my space" ON public.history_shares;
CREATE POLICY "view own shares or shares into my space" ON public.history_shares FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR (couple_id = public.my_couple_id() AND revoked_at IS NULL));

-- 4. End a couple space. Each member keeps their own record. The space closes for both.
CREATE OR REPLACE FUNCTION public.end_relationship(_outcome text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _couple_id uuid := public.my_couple_id();
  _couple public.couples%ROWTYPE;
  _member record;
  _partner text;
BEGIN
  IF _couple_id IS NULL THEN
    RAISE EXCEPTION 'You are not in a couple space';
  END IF;
  IF _outcome NOT IN ('ended_clarity','ended_mutual','ended_other') THEN
    RAISE EXCEPTION 'Unknown outcome: %', _outcome;
  END IF;

  SELECT * INTO _couple FROM public.couples WHERE id = _couple_id FOR UPDATE;
  IF _couple.outcome <> 'active' THEN
    RAISE EXCEPTION 'This relationship has already ended';
  END IF;

  FOR _member IN SELECT user_id FROM public.couple_members WHERE couple_id = _couple_id LOOP
    SELECT COALESCE(
             (SELECT p.display_name FROM public.couple_members m
                JOIN public.profiles p ON p.id = m.user_id
               WHERE m.couple_id = _couple_id AND m.user_id <> _member.user_id LIMIT 1),
             'Partner')
      INTO _partner;

    INSERT INTO public.relationship_history
      (user_id, couple_id, partner_name, stage, outcome, started_at, ended_at, snapshot)
    VALUES (
      _member.user_id, _couple_id, _partner, _couple.stage, _outcome, _couple.created_at, now(),
      COALESCE((SELECT jsonb_object_agg(r.module,
                  jsonb_build_object('answers', r.answers, 'completed_at', r.updated_at))
                FROM public.assessment_responses r
                WHERE r.user_id = _member.user_id AND r.status = 'completed'), '{}'::jsonb)
    )
    ON CONFLICT (user_id, couple_id) DO NOTHING;
  END LOOP;

  UPDATE public.couples SET outcome = _outcome, ended_at = now() WHERE id = _couple_id;
  DELETE FROM public.couple_members WHERE couple_id = _couple_id;
END $$;

-- 5. Consent actions. Writes go through these functions only.
CREATE OR REPLACE FUNCTION public.share_history_into_my_space(_relationship_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _couple_id uuid := public.my_couple_id();
BEGIN
  IF _couple_id IS NULL THEN
    RAISE EXCEPTION 'Join a couple space before sharing history';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.relationship_history WHERE id = _relationship_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'You can only share your own history';
  END IF;
  INSERT INTO public.history_shares (owner_id, relationship_id, couple_id)
    SELECT auth.uid(), _relationship_id, _couple_id
    WHERE NOT EXISTS (SELECT 1 FROM public.history_shares
                      WHERE relationship_id = _relationship_id AND couple_id = _couple_id AND revoked_at IS NULL);
END $$;

CREATE OR REPLACE FUNCTION public.revoke_history_share(_relationship_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.history_shares SET revoked_at = now()
   WHERE owner_id = auth.uid() AND relationship_id = _relationship_id AND revoked_at IS NULL;
END $$;

GRANT EXECUTE ON FUNCTION public.end_relationship(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.share_history_into_my_space(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_history_share(uuid) TO authenticated;
