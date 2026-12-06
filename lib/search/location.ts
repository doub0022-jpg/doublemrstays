export async function resolveSimilarDestination(input: string): Promise<string | undefined> {
  const value = input.trim();
  if (!value || !process.env.DATABASE_URL) return undefined;

  try {
    const { db } = await import("@/lib/db");
    const rows = await db.$queryRaw<Array<{ name: string }>>`
      SELECT "name"
      FROM "Destination"
      WHERE similarity(lower("name"), lower(${value})) >= 0.25
      ORDER BY similarity(lower("name"), lower(${value})) DESC
      LIMIT 1
    `;
    return rows[0]?.name;
  } catch {
    // Keep search available if pg_trgm has not yet been enabled in the database.
    // The client still applies its local typo-tolerant location matching.
    return undefined;
  }
}
