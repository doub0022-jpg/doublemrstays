import type { EventProvider, EventQuery, HannyEvent } from "../types";

/**
 * Admin-managed events are the default source.
 * This in-memory adapter deliberately returns no events until a persisted,
 * approved admin event repository is connected. It never invents events.
 */
export class AdminEventProvider implements EventProvider {
  readonly name = "admin" as const;

  async search(query: EventQuery = {}): Promise<HannyEvent[]> {
    const approvedEvents: HannyEvent[] = [];

    const q = query.q?.trim().toLowerCase();
    return approvedEvents.filter((event) => {
      const matchesText =
        !q ||
        event.title.toLowerCase().includes(q) ||
        event.artists.some((artist) => artist.toLowerCase().includes(q)) ||
        event.venue.name.toLowerCase().includes(q);
      const matchesCity =
        !query.city || event.venue.city.toLowerCase() === query.city.toLowerCase();
      const matchesCategory =
        !query.category ||
        event.category.toLowerCase() === query.category.toLowerCase();
      const starts = new Date(event.startsAt).getTime();
      const matchesFrom = !query.from || starts >= new Date(query.from).getTime();
      const matchesTo = !query.to || starts <= new Date(query.to).getTime();
      return matchesText && matchesCity && matchesCategory && matchesFrom && matchesTo;
    });
  }
}
