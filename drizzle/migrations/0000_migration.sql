CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Partner',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.couples (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stage text NOT NULL DEFAULT 'engaged' CHECK (stage IN ('courting','engaged','married')),
  invite_code text NOT NULL UNIQUE DEFAULT upper(substr(md5(random()::text),1,6)),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.couple_members (
  couple_id uuid NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  user_id uuid NOT NULL UNIQUE,
  ready_to_reveal boolean NOT NULL DEFAULT false,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (couple_id, user_id)
);
CREATE TABLE public.assessment_responses (
  user_id uuid NOT NULL,
  module text NOT NULL,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','completed')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, module)
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, UPDATE ON public.couples TO authenticated;
GRANT SELECT ON public.couple_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessment_responses TO authenticated;
GRANT ALL ON public.profiles, public.couples, public.couple_members, public.assessment_responses TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couple_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_responses ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.my_couple_id() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
$$ SELECT couple_id FROM public.couple_members WHERE user_id = auth.uid() $$;

CREATE POLICY "own or partner profile" ON public.profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR id IN (SELECT user_id FROM public.couple_members WHERE couple_id = public.my_couple_id()));
CREATE POLICY "insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid());
CREATE POLICY "view my couple" ON public.couples FOR SELECT TO authenticated USING (id = public.my_couple_id());
CREATE POLICY "update my couple" ON public.couples FOR UPDATE TO authenticated USING (id = public.my_couple_id());
CREATE POLICY "view members" ON public.couple_members FOR SELECT TO authenticated USING (couple_id = public.my_couple_id());
CREATE POLICY "own responses only" ON public.assessment_responses FOR ALL TO authenticated
USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Lock answers once a user has tapped Ready to Reveal
CREATE OR REPLACE FUNCTION public.guard_locked_responses() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.couple_members WHERE user_id = COALESCE(NEW.user_id, OLD.user_id) AND ready_to_reveal) THEN
    RAISE EXCEPTION 'Responses are locked after Ready to Reveal';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER trg_guard_locked BEFORE INSERT OR UPDATE OR DELETE ON public.assessment_responses
FOR EACH ROW EXECUTE FUNCTION public.guard_locked_responses();

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1), 'Partner'))
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.create_couple(_stage text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cid uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF public.my_couple_id() IS NOT NULL THEN RAISE EXCEPTION 'You are already in a couple space'; END IF;
  INSERT INTO public.couples (stage, created_by) VALUES (_stage, auth.uid()) RETURNING id INTO cid;
  INSERT INTO public.couple_members (couple_id, user_id) VALUES (cid, auth.uid());
  RETURN cid;
END $$;

CREATE OR REPLACE FUNCTION public.join_couple(_code text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cid uuid; n int;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF public.my_couple_id() IS NOT NULL THEN RAISE EXCEPTION 'You are already in a couple space'; END IF;
  SELECT id INTO cid FROM public.couples WHERE invite_code = upper(trim(_code));
  IF cid IS NULL THEN RAISE EXCEPTION 'Invite code not found'; END IF;
  SELECT count(*) INTO n FROM public.couple_members WHERE couple_id = cid;
  IF n >= 2 THEN RAISE EXCEPTION 'This couple space is already full'; END IF;
  INSERT INTO public.couple_members (couple_id, user_id) VALUES (cid, auth.uid());
  RETURN cid;
END $$;

-- Status-only view of partner progress (never answers)
CREATE OR REPLACE FUNCTION public.couple_progress() RETURNS TABLE(user_id uuid, module text, status text, updated_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.user_id, r.module, r.status, r.updated_at FROM public.assessment_responses r
  WHERE r.user_id IN (SELECT m.user_id FROM public.couple_members m WHERE m.couple_id = public.my_couple_id())
$$;

CREATE OR REPLACE FUNCTION public.set_ready_to_reveal(_ready boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _ready AND (SELECT count(*) FROM public.assessment_responses WHERE user_id = auth.uid() AND status = 'completed') < 6 THEN
    RAISE EXCEPTION 'Complete all six assessments first';
  END IF;
  IF NOT _ready AND (SELECT bool_and(ready_to_reveal) AND count(*) = 2 FROM public.couple_members WHERE couple_id = public.my_couple_id()) THEN
    RAISE EXCEPTION 'Reveal already unlocked';
  END IF;
  UPDATE public.couple_members SET ready_to_reveal = _ready WHERE user_id = auth.uid();
END $$;

-- Answers of both partners, only when both tapped Ready
CREATE OR REPLACE FUNCTION public.revealed_responses() RETURNS TABLE(user_id uuid, module text, answers jsonb)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE cid uuid := public.my_couple_id();
BEGIN
  IF cid IS NULL OR (SELECT count(*) FROM public.couple_members WHERE couple_id = cid AND ready_to_reveal) < 2 THEN
    RAISE EXCEPTION 'Reveal is still locked';
  END IF;
  RETURN QUERY SELECT r.user_id, r.module, r.answers FROM public.assessment_responses r
  WHERE r.user_id IN (SELECT m.user_id FROM public.couple_members m WHERE m.couple_id = cid);
END $$;

REVOKE EXECUTE ON FUNCTION public.create_couple(text), public.join_couple(text), public.couple_progress(), public.set_ready_to_reveal(boolean), public.revealed_responses(), public.my_couple_id() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.create_couple(text), public.join_couple(text), public.couple_progress(), public.set_ready_to_reveal(boolean), public.revealed_responses(), public.my_couple_id() TO authenticated;