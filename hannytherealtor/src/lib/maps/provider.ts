export type MapProvider = "google" | "leaflet-osm";

export function getMapProvider(): MapProvider {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()
    ? "google"
    : "leaflet-osm";
}

export const MAP_BRAND = {
  lagoon: "#0F8B8D",
  coral: "#EF5B3C",
  violet: "#6C3FD1",
  mist: "#F4F8F9",
  slate: "#2E3A59",
} as const;

export const MAP_COST_POLICY = {
  useStraightLineDistanceFirst: true,
  requestRoutesOnlyAfterUserAction: true,
  cacheListingVenuePairs: true,
  usePlacesNewAutocomplete: true,
  useAdvancedMarkers: true,
  useLegacyPlacesApi: false,
  useLegacyDistanceMatrixApi: false,
} as const;

export function googleMapsSetupStatus() {
  return {
    provider: getMapProvider(),
    configured: getMapProvider() === "google",
    requiredEnvironmentVariable: "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY",
  };
}
