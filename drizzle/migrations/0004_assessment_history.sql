-- Growth history: a dated copy of each completed assessment, saved when someone retakes it.
-- Private to each person, like assessment_responses.
CREATE TABLE IF NOT EXISTS public.assessment_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module text NOT NULL,
  answers jsonb NOT NULL,
  completed_at timestamptz NOT NULL,
  archived_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS assessment_history_user_module_idx
  ON public.assessment_history (user_id, module, completed_at DESC);

ALTER TABLE public.assessment_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own history only" ON public.assessment_history
  FOR SELECT TO authenticated USING (user_id = auth.uid());

GRANT SELECT ON public.assessment_history TO authenticated;
GRANT ALL ON public.assessment_history TO service_role;

-- Retake: archive the completed answers, then start a fresh pass.
-- Writes go through this function only. The existing guard trigger still blocks
-- retakes once the caller is Ready to Reveal.
CREATE OR REPLACE FUNCTION public.retake_assessment(_module text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _row public.assessment_responses%ROWTYPE;
BEGIN
  SELECT * INTO _row FROM public.assessment_responses WHERE user_id = auth.uid() AND module = _module;
  IF NOT FOUND OR _row.status <> 'completed' THEN
    RAISE EXCEPTION 'Only a completed assessment can be retaken';
  END IF;
  INSERT INTO public.assessment_history (user_id, module, answers, completed_at)
    VALUES (auth.uid(), _module, _row.answers, _row.updated_at);
  UPDATE public.assessment_responses
    SET answers = '{}'::jsonb, status = 'in_progress', updated_at = now()
    WHERE user_id = auth.uid() AND module = _module;
END $$;

GRANT EXECUTE ON FUNCTION public.retake_assessment(text) TO authenticated;
