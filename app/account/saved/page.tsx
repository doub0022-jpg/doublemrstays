import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import ListingCard from "@/components/ListingCard";
import type { Listing } from "@/lib/types";

export default async function AccountSavedPage() {
  const customer = await getCustomer();
  if (!customer) return null;
  const saved = await db.favourite.findMany({ where: { customerId: customer.id, listing: { verified: true } }, include: { listing: { include: { destination: true } } }, orderBy: { listingId: "asc" } });
  const listings: Listing[] = saved.map(({ listing }) => ({ id: listing.id, category: listing.category.toLowerCase() as Listing["category"], title: listing.title, location: listing.destination.name, type: listing.type, description: listing.description, price: listing.priceKobo / 100, unit: listing.unit, capacity: listing.capacity, bedrooms: listing.bedrooms ?? undefined, features: listing.features, images: listing.images, vibes: listing.vibes, instantBook: listing.instantBook, status: "available" }));
  return <section><h1 className="font-display text-4xl">Saved places</h1><p className="mt-2 text-sm text-slate">A shortlist of places worth coming back to.</p>
    {listings.length ? <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{listings.map((listing) => <ListingCard key={listing.id} l={listing} />)}</div> : <div className="mt-7 rounded-3xl border border-dune bg-white p-8"><h2 className="font-display text-2xl">Your shortlist starts here.</h2><p className="mt-2 text-sm text-slate">Tap the heart on any listing to keep it close. Saves made before sign-in will be added when you return here.</p><a href="/search" className="btn btn-gold mt-5 inline-flex">Discover listings</a></div>}
  </section>;
}
