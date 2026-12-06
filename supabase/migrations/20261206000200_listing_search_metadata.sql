ALTER TABLE "Listing"
  ADD COLUMN IF NOT EXISTS "instantBook" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "vibes" text[] NOT NULL DEFAULT ARRAY[]::text[];
