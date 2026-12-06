-- Additive search enhancement for the existing Prisma schema.
-- Prisma's default PostgreSQL table names are quoted PascalCase identifiers.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS "Destination_name_trgm_idx"
  ON "Destination" USING GIN (lower("name") gin_trgm_ops);

-- Helps case-insensitive prefix and substring destination lookup as well.
CREATE INDEX IF NOT EXISTS "Destination_name_lower_idx"
  ON "Destination" (lower("name"));
