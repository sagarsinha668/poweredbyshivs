REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS public.job_state (
  name text PRIMARY KEY,
  status text NOT NULL DEFAULT 'idle',
  locked_until timestamptz,
  paused_reason text,
  last_run_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.job_state TO authenticated;
GRANT ALL ON public.job_state TO service_role;

ALTER TABLE public.job_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "job_state_readable" ON public.job_state
  FOR SELECT TO authenticated USING (true);

CREATE TRIGGER job_state_touch BEFORE UPDATE ON public.job_state
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.job_state (name) VALUES ('publish_worker')
  ON CONFLICT (name) DO NOTHING;

DROP POLICY IF EXISTS "media_own_select" ON storage.objects;
DROP POLICY IF EXISTS "media_own_insert" ON storage.objects;
DROP POLICY IF EXISTS "media_own_update" ON storage.objects;
DROP POLICY IF EXISTS "media_own_delete" ON storage.objects;

CREATE POLICY "media_own_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'media' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "media_own_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "media_own_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "media_own_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND (storage.foldername(name))[1] = auth.uid()::text);