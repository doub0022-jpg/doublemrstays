# Stage 2 platform foundation

This change introduces typed event-provider and map-provider foundations. It does not claim that live maps, event inventory, booking availability or external services are active.

## Event providers

- The admin-managed provider is the default.
- The default provider currently returns an empty catalogue until an approved persistent admin event store is connected (**Needs backend**).
- The optional SerpApi adapter is server-side only and requires `SERPAPI_KEY` (**Needs API key**).
- External feed records are marked `sample` until reviewed. Do not show an unverified artist, date or ticket price as confirmed.
- No third-party website scraping is used.
- Every event response carries the instruction: "Confirm details with the organiser."

Endpoint: `GET /api/events?q=&city=&category=&from=&to=`. Use `source=serpapi` only when the key is configured.

## Google Maps

The map provider selector is in `src/lib/maps/provider.ts`. Google Maps is selected when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` exists; otherwise the configured demo provider is Leaflet/OpenStreetMap. The actual map renderer, AdvancedMarkerElement, Places API (New), Routes API and caching still need UI integration and a configured key (**Needs API key**). Legacy Places and Distance Matrix APIs are prohibited.

### Setup

1. Create a Google Cloud project for Hanny.
2. Enable billing and Maps JavaScript API, Places API (New), and Routes API.
3. Create a Map ID and apply the approved teal/coral/violet/white/mist/slate styling.
4. Create a browser key restricted to the exact production domains and only the APIs used by the browser. Keep server secrets out of `NEXT_PUBLIC_*`.
5. Add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to local and Vercel environment settings.
6. Set budget alerts and conservative daily API quotas. Alerts are notifications, not hard spending caps.
7. Use Places session tokens and field masks; cache geocodes and listing/venue route results. Use straight-line distance first and request Routes only after the visitor asks to check travel time.

## Remaining integration work

- Google map renderer, clustering, map/list sync, area drawing, radius circles, Street View and nearby-place panels.
- Event admin CRUD, CSV import, suggestion moderation and persistent event records (**Needs backend**).
- Stay-near-event availability queries against booking calendars (**Needs backend**).
- PWA icon PNG assets and service worker/offline cache; manifest is now present.
- Install prompt, onboarding, push notifications, passkeys, Wallet passes, trips, loyalty, business dashboard, safety workflows and multilingual support (**Needs backend and/or provider integrations**).

## Brand invariants

Lagoon Teal `#0F8B8D`, Sunset Coral `#EF5B3C`, Royal Violet `#6C3FD1`, white, Mist `#F4F8F9`, Slate `#2E3A59`. No gold, yellow, amber or black.
