-- 0005: Ready to Reveal only locks answers once every assessment for the couple's stage is complete.
--
-- Why: a couple who tapped Ready before a new assessment (e.g. Vision & Strengths) existed was
-- locked out of filling it in. Now:
--   * a user who is ready but incomplete can still edit answers;
--   * the first save that leaves them incomplete clears their readiness, so the partner sees the true state;
--   * completed and ready users stay locked, as before.
-- Safe to re-run.

CREATE OR REPLACE FUNCTION public.user_stage_complete(_uid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM unnest(public.stage_modules((
      SELECT c.stage FROM public.couples c JOIN public.couple_members m ON m.couple_id = c.id WHERE m.user_id = _uid
    ))) AS req(module)
    WHERE NOT EXISTS (
      SELECT 1 FROM public.assessment_responses r
      WHERE r.user_id = _uid AND r.module = req.module AND r.status = 'completed'
    )
  )
$$;

CREATE OR REPLACE FUNCTION public.guard_locked_responses() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := COALESCE(NEW.user_id, OLD.user_id);
BEGIN
  IF EXISTS (SELECT 1 FROM public.couple_members WHERE user_id = _uid AND ready_to_reveal)
     AND public.user_stage_complete(_uid) THEN
    RAISE EXCEPTION 'Responses are locked after Ready to Reveal';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.clear_ready_if_incomplete() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.user_stage_complete(NEW.user_id) THEN
    UPDATE public.couple_members SET ready_to_reveal = false WHERE user_id = NEW.user_id AND ready_to_reveal;
  END IF;
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS trg_clear_ready_if_incomplete ON public.assessment_responses;
CREATE TRIGGER trg_clear_ready_if_incomplete
  AFTER INSERT OR UPDATE ON public.assessment_responses
  FOR EACH ROW EXECUTE FUNCTION public.clear_ready_if_incomplete();
