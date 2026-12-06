import type { Listing, Query } from "./types";
export interface Result { matches: Listing[]; alternatives: Listing[] }
const OVER_BUDGET_TOLERANCE = 1.3; // show up to 30% over budget as clearly-labelled alternatives
// Deterministic filter + rank. No AI claims; an AI layer can later replace/augment rank().
export function search(items: Listing[], q: Query): Result {
  const pool = items.filter((i) =>
    i.category === q.category && i.status !== "unavailable" &&
    (!q.destination || i.location.toLowerCase().includes(q.destination.toLowerCase())) &&
    (!q.guests || i.capacity >= q.guests) &&
    (!q.type || i.type.toLowerCase().includes(q.type.toLowerCase())) &&
    (!q.bedrooms || (i.bedrooms ?? 0) >= q.bedrooms));
  if (!q.budget) return { matches: pool, alternatives: [] };
  const within = pool.filter((i) => i.price <= q.budget!);
  const over = pool.filter((i) => i.price > q.budget! && i.price <= q.budget! * OVER_BUDGET_TOLERANCE);
  return {
    matches: within.sort((a, b) => Math.abs(q.budget! - a.price) - Math.abs(q.budget! - b.price)),
    alternatives: over.sort((a, b) => a.price - b.price),
  };
}
