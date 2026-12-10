export type EventStatus = "confirmed" | "sample";
export type EventSource = "admin" | "serpapi" | "partner";

export type HannyEvent = {
  id: string;
  title: string;
  artists: string[];
  category: string;
  venue: {
    name: string;
    googlePlaceId?: string;
    latitude?: number;
    longitude?: number;
    city: string;
  };
  startsAt: string;
  endsAt?: string;
  doorsAt?: string;
  ticketUrl?: string;
  imageUrl?: string;
  source: EventSource;
  lastVerifiedAt?: string;
  status: EventStatus;
};

export type EventQuery = {
  q?: string;
  city?: string;
  category?: string;
  from?: string;
  to?: string;
};

export interface EventProvider {
  readonly name: EventSource;
  search(query?: EventQuery): Promise<HannyEvent[]>;
}
