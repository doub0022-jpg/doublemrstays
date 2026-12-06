import { LISTINGS } from "./data";
import type { Listing } from "./types";
// With DATABASE_URL set, only admin-verified listings are shown. Without it, labelled demo content is used.
export async function getListings(): Promise<Listing[]> {
  if (!process.env.DATABASE_URL) return LISTINGS;
  const { db } = await import("./db");
  const rows = await db.listing.findMany({ where: { verified: true }, include: { destination: true } });
  return rows.map((r) => ({ id: r.id, category: r.category.toLowerCase() as Listing["category"], title: r.title, location: r.destination.name, type: r.type,
    description: r.description, price: r.priceKobo / 100, unit: r.unit, capacity: r.capacity, bedrooms: r.bedrooms ?? undefined, features: r.features, images: r.images, vibes: r.vibes, instantBook: r.instantBook, status: "available" as const }));
}
