-- Share only how many graduation checklist items each partner has ticked.
-- Individual ticks stay on the device that made them.
ALTER TABLE public.couple_members
  ADD COLUMN IF NOT EXISTS graduation_ticked smallint NOT NULL DEFAULT 0
  CHECK (graduation_ticked BETWEEN 0 AND 10);

-- Partners can read each other's couple_members rows already ("view members"),
-- so the count is visible to the other partner without a new policy.
-- Writes go through this function, which only touches the caller's own row.
CREATE OR REPLACE FUNCTION public.set_graduation_progress(_ticked int)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _ticked IS NULL OR _ticked < 0 OR _ticked > 10 THEN
    RAISE EXCEPTION 'Invalid checklist count';
  END IF;
  UPDATE public.couple_members SET graduation_ticked = _ticked WHERE user_id = auth.uid();
END $$;
GRANT EXECUTE ON FUNCTION public.set_graduation_progress(int) TO authenticated;

-- Same as 0002, plus: after a graduation both checklist counts start again at zero.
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
    UPDATE public.couple_members SET wants_to_graduate = false, ready_to_reveal = false, graduation_ticked = 0 WHERE couple_id = _cid;
    RETURN _next;
  END IF;
  RETURN _stage;
END $function$;
GRANT EXECUTE ON FUNCTION public.request_graduation(boolean) TO authenticated;
