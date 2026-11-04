ALTER TABLE public.couple_members ADD COLUMN IF NOT EXISTS wants_to_graduate boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.stage_modules(_stage text) RETURNS text[] LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE _stage
    WHEN 'dating' THEN ARRAY['wheel','values','vision']
    WHEN 'courting' THEN ARRAY['wheel','values','vision','love','apology','conflict']
    ELSE ARRAY['wheel','values','vision','love','apology','conflict','money'] END
$$;

CREATE OR REPLACE FUNCTION public.set_ready_to_reveal(_ready boolean)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _mods text[];
BEGIN
  SELECT public.stage_modules(stage) INTO _mods FROM public.couples WHERE id = public.my_couple_id();
  IF _ready AND (SELECT count(*) FROM public.assessment_responses WHERE user_id = auth.uid() AND status = 'completed' AND module = ANY(_mods)) < coalesce(array_length(_mods,1),0) THEN
    RAISE EXCEPTION 'Complete all assessments for your stage first';
  END IF;
  IF NOT _ready AND (SELECT bool_and(ready_to_reveal) AND count(*) = 2 FROM public.couple_members WHERE couple_id = public.my_couple_id()) THEN
    RAISE EXCEPTION 'Reveal already unlocked';
  END IF;
  UPDATE public.couple_members SET ready_to_reveal = _ready WHERE user_id = auth.uid();
END $function$;

CREATE OR REPLACE FUNCTION public.request_graduation(_want boolean)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _cid uuid := public.my_couple_id(); _stage text; _next text;
BEGIN
  IF _cid IS NULL THEN RAISE EXCEPTION 'No couple space'; END IF;
  SELECT stage INTO _stage FROM public.couples WHERE id = _cid;
  _next := CASE _stage WHEN 'dating' THEN 'courting' WHEN 'courting' THEN 'engaged' WHEN 'engaged' THEN 'married' ELSE NULL END;
  IF _next IS NULL THEN RAISE EXCEPTION 'Already at the final stage'; END IF;
  UPDATE public.couple_members SET wants_to_graduate = _want WHERE user_id = auth.uid();
  IF (SELECT count(*) = 2 AND bool_and(wants_to_graduate) FROM public.couple_members WHERE couple_id = _cid) THEN
    UPDATE public.couples SET stage = _next WHERE id = _cid;
    UPDATE public.couple_members SET wants_to_graduate = false, ready_to_reveal = false WHERE couple_id = _cid;
    RETURN _next;
  END IF;
  RETURN _stage;
END $function$;
GRANT EXECUTE ON FUNCTION public.request_graduation(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.stage_modules(text) TO authenticated;