-- Structured listing-specific detail content, house rules and policy copy.
-- Values remain nullable/empty until verified listing data is entered.
ALTER TABLE "Listing"
  ADD COLUMN IF NOT EXISTS "details" jsonb,
  ADD COLUMN IF NOT EXISTS "houseRules" text[] NOT NULL DEFAULT ARRAY[]::text[],
  ADD COLUMN IF NOT EXISTS "policies" jsonb;
