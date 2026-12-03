import type { Listing } from "./types";
// DEMONSTRATION CONTENT ONLY. Titles, prices and details are placeholders to exercise the UI.
// Replace with real inventory from the database (Stage 3) via the admin dashboard (Stage 5).
const d = (x: Omit<Listing, "status" | "images">): Listing => ({ ...x, status: "demo", images: [] });
export const LISTINGS: Listing[] = [
  d({ id: "demo-stay-1", category: "stays", title: "Sample Serviced Apartment", location: "Lagos", type: "Serviced apartment", description: "Placeholder listing demonstrating the stays layout.", price: 150000, unit: "night", capacity: 3, bedrooms: 2, features: ["Wi-Fi", "Pool", "Generator"] }),
  d({ id: "demo-stay-2", category: "stays", title: "Sample Penthouse", location: "Lagos", type: "Penthouse", description: "Placeholder listing demonstrating the stays layout.", price: 320000, unit: "night", capacity: 6, bedrooms: 3, features: ["Wi-Fi", "Gym", "Sea view"] }),
  d({ id: "demo-stay-3", category: "stays", title: "Sample Villa", location: "Cape Town", type: "Private villa", description: "Placeholder listing demonstrating the stays layout.", price: 450000, unit: "night", capacity: 8, bedrooms: 4, features: ["Pool", "Garden"] }),
  d({ id: "demo-car-1", category: "mobility", title: "Sample Executive Sedan", location: "Abuja", type: "Executive sedan", description: "Placeholder listing with chauffeur option.", price: 120000, unit: "day", capacity: 3, features: ["Chauffeur", "Airport transfer"] }),
  d({ id: "demo-car-2", category: "mobility", title: "Sample Luxury SUV", location: "Lagos", type: "SUV", description: "Placeholder listing demonstrating the mobility layout.", price: 180000, unit: "day", capacity: 6, features: ["Chauffeur or self-drive"] }),
  d({ id: "demo-boat-1", category: "cruises", title: "Sample Sunset Cruise", location: "Lagos", type: "Sunset cruise", description: "Placeholder listing demonstrating the cruises layout.", price: 400000, unit: "trip", capacity: 12, features: ["Crew", "Sound system"] }),
  d({ id: "demo-exp-1", category: "experiences", title: "Sample Private Dining", location: "Lagos", type: "Private dining", description: "Placeholder listing demonstrating the experiences layout.", price: 250000, unit: "event", capacity: 6, features: ["Private chef", "Setup included"] }),
  d({ id: "demo-exp-2", category: "experiences", title: "Sample Romantic Getaway", location: "Cape Town", type: "Romantic getaway", description: "Placeholder listing demonstrating the experiences layout.", price: 500000, unit: "package", capacity: 2, features: ["Decor", "Photography option"] }),
];
export const DESTINATIONS = ["Lagos", "Abuja", "Cape Town", "Johannesburg"];
