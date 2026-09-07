ALTER TABLE public.scheduled_posts
  ADD COLUMN IF NOT EXISTS autopilot boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS image_prompt text;

CREATE INDEX IF NOT EXISTS scheduled_posts_autopilot_idx
  ON public.scheduled_posts (status, scheduled_at) WHERE autopilot;