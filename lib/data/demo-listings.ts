import type { Listing } from "../types";

// DEMO CONTENT ONLY. Every title, price, feature and description below is fictional
// placeholder data for layout and search testing. It is not bookable inventory.
// Images intentionally remain empty so the branded Photo fallback is displayed.
const demo = (item: Omit<Listing, "status" | "images">): Listing => ({
  ...item,
  status: "demo",
  images: [],
});

export const DEMO_LISTINGS: Listing[] = [
  demo({ id: "demo-stay-01", category: "stays", title: "Lekki Garden Residence", location: "Lekki, Lagos", type: "Serviced apartment", description: "Demo content — a placeholder two-bedroom residence.", price: 180000, unit: "night", capacity: 4, bedrooms: 2, features: ["Pool", "Wi-Fi", "24/7 power", "Gated estate", "Parking"], vibes: ["Family", "Quiet"] }),
  demo({ id: "demo-stay-02", category: "stays", title: "Victoria Island City Suite", location: "Victoria Island, Lagos", type: "Apartment", description: "Demo content — a placeholder city stay.", price: 240000, unit: "night", capacity: 3, bedrooms: 2, features: ["Starlink", "On-site security", "Parking"], vibes: ["Business", "Nightlife"] }),
  demo({ id: "demo-stay-03", category: "stays", title: "Ikoyi Courtyard House", location: "Ikoyi, Lagos", type: "Townhouse", description: "Demo content — a placeholder townhouse.", price: 320000, unit: "night", capacity: 6, bedrooms: 3, features: ["Pool", "Chef", "24/7 power", "Gated estate"], vibes: ["Romantic", "Quiet"] }),
  demo({ id: "demo-stay-04", category: "stays", title: "Ikeja Executive Apartment", location: "Ikeja, Lagos", type: "Serviced apartment", description: "Demo content — a placeholder business stay.", price: 145000, unit: "night", capacity: 2, bedrooms: 1, features: ["Wi-Fi", "24/7 power", "On-site security"], vibes: ["Business"] }),
  demo({ id: "demo-stay-05", category: "stays", title: "Abuja Hillview Villa", location: "Maitama, Abuja", type: "Private villa", description: "Demo content — a placeholder villa.", price: 410000, unit: "night", capacity: 8, bedrooms: 4, features: ["Pool", "Chef", "Gated estate", "Parking"] }),
  demo({ id: "demo-stay-06", category: "stays", title: "Cape Town Atlantic Apartment", location: "Sea Point, Cape Town", type: "Apartment", description: "Demo content — a placeholder coastal apartment.", price: 290000, unit: "night", capacity: 4, bedrooms: 2, features: ["Wi-Fi", "Pool", "Parking"], vibes: ["Beachfront", "Romantic"] }),
  demo({ id: "demo-car-01", category: "mobility", title: "Executive Saloon", location: "Lagos", type: "Luxury sedan", description: "Demo content — a placeholder chauffeured vehicle.", price: 135000, unit: "day", capacity: 3, features: ["Chauffeur", "Airport transfer", "On-site security"] }),
  demo({ id: "demo-car-02", category: "mobility", title: "Premium Full-size SUV", location: "Abuja", type: "Luxury SUV", description: "Demo content — a placeholder SUV.", price: 220000, unit: "day", capacity: 6, features: ["Chauffeur", "Self-drive option", "24/7 support"] }),
  demo({ id: "demo-car-03", category: "mobility", title: "Cape Town Grand Tourer", location: "Cape Town", type: "Coupe", description: "Demo content — a placeholder grand tourer.", price: 260000, unit: "day", capacity: 2, features: ["Self-drive option", "Airport transfer"] }),
  demo({ id: "demo-car-04", category: "mobility", title: "Johannesburg Executive SUV", location: "Johannesburg", type: "Luxury SUV", description: "Demo content — a placeholder executive SUV.", price: 195000, unit: "day", capacity: 5, features: ["Chauffeur", "On-site security"] }),
  demo({ id: "demo-yacht-01", category: "cruises", title: "Lagos Lagoon Day Charter", location: "Lagos", type: "Yacht charter", description: "Demo content — a placeholder private charter.", price: 650000, unit: "trip", capacity: 10, features: ["Crew", "Chef", "Sound system"] }),
  demo({ id: "demo-yacht-02", category: "cruises", title: "Lagos Sunset Yacht", location: "Victoria Island, Lagos", type: "Sunset cruise", description: "Demo content — a placeholder sunset cruise.", price: 480000, unit: "trip", capacity: 8, features: ["Crew", "Sound system", "Refreshments"], vibes: ["Nightlife", "Romantic"] }),
  demo({ id: "demo-yacht-03", category: "cruises", title: "Cape Town Coastal Charter", location: "Cape Town", type: "Coastal yacht charter", description: "Demo content — a placeholder coastal charter.", price: 720000, unit: "trip", capacity: 12, features: ["Crew", "Catering", "Sound system"] }),
  demo({ id: "demo-exp-01", category: "experiences", title: "Private Chef Evening", location: "Lagos", type: "Private dining", description: "Demo content — a placeholder private dining experience.", price: 280000, unit: "event", capacity: 8, features: ["Chef", "Custom menu", "Setup"] }),
  demo({ id: "demo-exp-02", category: "experiences", title: "Abuja Culture & Cuisine", location: "Abuja", type: "Curated city experience", description: "Demo content — a placeholder guided outing.", price: 160000, unit: "person", capacity: 4, features: ["Guide", "Transport", "Dining"] }),
  demo({ id: "demo-exp-03", category: "experiences", title: "Cape Town Coastline Day", location: "Cape Town", type: "Coastal experience", description: "Demo content — a placeholder coastal day.", price: 350000, unit: "person", capacity: 4, features: ["Private transport", "Guide", "Beachfront"] }),
  demo({ id: "demo-exp-04", category: "experiences", title: "Johannesburg Art & Design Edit", location: "Johannesburg", type: "Arts and culture", description: "Demo content — a placeholder arts itinerary.", price: 175000, unit: "person", capacity: 4, features: ["Guide", "Private transport"] }),
];

export const DESTINATIONS = ["Lagos", "Abuja", "Cape Town", "Johannesburg"];
