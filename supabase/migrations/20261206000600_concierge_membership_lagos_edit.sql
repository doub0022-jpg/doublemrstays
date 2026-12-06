-- Phase 6: concierge requests and editorial guides. Membership benefits remain content placeholders.
CREATE TABLE IF NOT EXISTS public."ConciergeRequest" (
 "id" text PRIMARY KEY, "reference" text NOT NULL UNIQUE, "status" text NOT NULL DEFAULT 'new',
 "category" text NOT NULL, "location" text, "preferredDate" text, "budget" text, "guests" integer,
 "name" text NOT NULL, "email" text NOT NULL, "phone" text NOT NULL, "details" text,
 "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS concierge_request_status_created_idx ON public."ConciergeRequest"("status","createdAt" DESC);
ALTER TABLE public."ConciergeRequest" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."ConciergeRequest" FROM anon, authenticated;
CREATE TABLE IF NOT EXISTS public."Guide" (
 "id" text PRIMARY KEY, "slug" text NOT NULL UNIQUE, "title" text NOT NULL, "excerpt" text NOT NULL,
 "category" text NOT NULL, "heroImage" text, "body" text NOT NULL, "destination" text NOT NULL DEFAULT 'Lagos',
 "isDemo" boolean NOT NULL DEFAULT false, "published" boolean NOT NULL DEFAULT false,
 "publishedAt" timestamptz, "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS guide_published_date_idx ON public."Guide"("published","publishedAt" DESC);
ALTER TABLE public."Guide" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Published guides are public" ON public."Guide";
CREATE POLICY "Published guides are public" ON public."Guide" FOR SELECT TO anon, authenticated USING (published=true);
-- Clearly labelled editorial demo content. No events are seeded; events must be entered by an administrator.
INSERT INTO public."Guide"("id","slug","title","excerpt","category","heroImage","body","destination","isDemo","published","publishedAt") VALUES
('demo-guide-lagos-waterfront','a-slower-day-by-the-water','A Slower Day by the Water','A considered guide to making a day on the Lagos waterfront feel unhurried.','WATERFRONT','https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1800&q=85','Start early, before the city gathers pace. Build the day around a private boat, a relaxed lunch and enough room in the schedule to enjoy the water. Ask the concierge to confirm the vessel, weather window, pickup and any catering before you set out.','Lagos',true,true,now()),
('demo-guide-lagos-weekend','the-lagos-weekend-well-spent','The Lagos Weekend, Well Spent','A flexible weekend rhythm of a beautiful stay, good food and a little time outside.','CITY GUIDE','https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85','Choose a base that keeps the weekend easy. Leave room for a long breakfast, a thoughtful dinner reservation and one experience worth remembering. Traffic changes the shape of a Lagos day, so group plans by neighbourhood and let the concierge coordinate the transitions.','Lagos',true,true,now()),
('demo-guide-lagos-arrival','arrive-in-lagos-with-ease','Arrive in Lagos with Ease','A practical edit for smoother arrivals, transfers and first-night plans.','ARRIVALS','https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=85','A smooth arrival begins before the flight lands. Share your flight details, passenger count and luggage needs in advance. Confirm the pickup point and a reachable contact, then keep the first evening deliberately light. A pre-arranged table or in-villa meal can make the first hours feel effortless.','Lagos',true,true,now())
ON CONFLICT("slug") DO NOTHING;

INSERT INTO public.site_settings(key,value) VALUES ('concierge', jsonb_build_object('responseTime','We usually respond within one business day.')) ON CONFLICT(key) DO NOTHING;
