import type { EventProvider, EventQuery, HannyEvent } from "../types";

/**
 * Optional server-only Google Events adapter.
 * Requires SERPAPI_KEY. Results are cached for six hours by the route layer.
 * The admin provider remains the default and no website scraping is performed.
 */
export class SerpApiEventProvider implements EventProvider {
  readonly name = "serpapi" as const;

  async search(query: EventQuery = {}): Promise<HannyEvent[]> {
    const key = process.env.SERPAPI_KEY;
    if (!key) throw new Error("SERPAPI_NOT_CONFIGURED");

    const searchTerm = [query.q, query.city || "Lagos", query.category, "events"]
      .filter(Boolean)
      .join(" ");
    const url = new URL("https://serpapi.com/search.json");
    url.searchParams.set("engine", "google_events");
    url.searchParams.set("q", searchTerm);
    url.searchParams.set("api_key", key);

    const response = await fetch(url, { next: { revalidate: 21600 } });
    if (!response.ok) throw new Error("EVENT_PROVIDER_UNAVAILABLE");

    const payload = (await response.json()) as {
      events_results?: Array<Record<string, unknown>>;
    };

    // SerpApi's upstream event shape can evolve. Do not publish unverified
    // records until each result can be normalised and validated by moderation.
    // Raw provider records are intentionally not exposed as HannyEvent objects.
    if (!Array.isArray(payload.events_results)) return [];
    return payload.events_results
      .map((record) => normaliseSerpEvent(record, query.city || "Lagos"))
      .filter((event): event is HannyEvent => event !== null);
  }
}

function normaliseSerpEvent(record: Record<string, unknown>, city: string): HannyEvent | null {
  const title = typeof record.title === "string" ? record.title : "";
  const date = record.date as { start_date?: string; when?: string } | undefined;
  const venue = record.address;
  const venueName = Array.isArray(venue) ? venue.filter((v) => typeof v === "string").join(", ") : "";
  const start = date?.start_date;
  if (!title || !start || !venueName) return null;

  // External-feed entries remain sample/pending until an admin verifies them.
  return {
    id: `serp-${encodeURIComponent(title.toLowerCase()).slice(0, 60)}-${start}`,
    title,
    artists: [],
    category: "Event",
    venue: { name: venueName, city },
    startsAt: start,
    source: "serpapi",
    status: "sample",
  };
}
