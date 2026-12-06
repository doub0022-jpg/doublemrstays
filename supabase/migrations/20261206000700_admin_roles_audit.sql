-- Phase 7: server-authoritative admin membership and audit history.
CREATE TABLE IF NOT EXISTS public.admin_memberships(id text PRIMARY KEY,"authUserId" uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,role text NOT NULL CHECK(role IN('owner','manager','concierge','editor')),active boolean NOT NULL DEFAULT true,"createdAt" timestamptz NOT NULL DEFAULT now(),"updatedAt" timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS admin_memberships_role_active_idx ON public.admin_memberships(role,active);
ALTER TABLE public.admin_memberships ENABLE ROW LEVEL SECURITY;REVOKE ALL ON public.admin_memberships FROM anon,authenticated;
CREATE TABLE IF NOT EXISTS public.audit_log(id text PRIMARY KEY,"actorAuthUserId" uuid NOT NULL REFERENCES auth.users(id),"actorEmail" text NOT NULL,"actorRole" text NOT NULL CHECK("actorRole" IN('owner','manager','concierge','editor')),action text NOT NULL,entity text NOT NULL,"entityId" text,metadata jsonb NOT NULL DEFAULT '{}'::jsonb,"createdAt" timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS audit_log_created_at_idx ON public.audit_log("createdAt" DESC);CREATE INDEX IF NOT EXISTS audit_log_actor_idx ON public.audit_log("actorAuthUserId","createdAt" DESC);
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;REVOKE ALL ON public.audit_log FROM anon,authenticated;
ALTER TABLE public."ConciergeRequest" ADD COLUMN IF NOT EXISTS "internalNotes" text;
ALTER TABLE public."Listing" ADD COLUMN IF NOT EXISTS "updatedAt" timestamptz NOT NULL DEFAULT now();
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)VALUES('listings','listings',true,5242880,ARRAY['image/jpeg','image/png','image/webp','image/avif'])ON CONFLICT(id)DO UPDATE SET public=true,file_size_limit=5242880,allowed_mime_types=EXCLUDED.allowed_mime_types;
-- Sign in once, copy the UUID from Supabase Authentication > Users, replace the value below, then run in SQL Editor.
-- INSERT INTO public.admin_memberships(id,"authUserId",role,active) VALUES(gen_random_uuid()::text,'PASTE-AUTH-USER-UUID-HERE','owner',true) ON CONFLICT("authUserId")DO UPDATE SET role='owner',active=true,"updatedAt"=now();
