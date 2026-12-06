-- Shared, atomic request throttling for serverless API routes.
CREATE TABLE IF NOT EXISTS public.api_rate_limits (
 "key" text NOT NULL,
 bucket_start timestamptz NOT NULL,
 count integer NOT NULL DEFAULT 0 CHECK (count >= 0),
 PRIMARY KEY ("key",bucket_start)
);
CREATE INDEX IF NOT EXISTS api_rate_limits_bucket_start_idx ON public.api_rate_limits(bucket_start);
ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.api_rate_limits FROM anon, authenticated;
