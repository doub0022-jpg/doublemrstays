import { getListings } from "./listings";
import type { Listing, Category } from "./types";
import { listingSlug } from "./slug";

const categoryMap: Record<string, Category> = {
  stays: "stays", cars: "mobility", mobility: "mobility",
  yachts: "cruises", cruises: "cruises", experiences: "experiences",
};
const ACTIVE_BOOKINGS = ["APPROVED", "DEPOSIT_PAID", "PAID", "CONFIRMED"] as const;

export type DateBlock = { start: string; end: string; source: "blocked" | "booked" };
export type ListingDetails = {
  listing: Listing;
  details: Record<string, unknown>;
  houseRules: string[];
  policies: Record<string, unknown>;
  dateBlocks: DateBlock[];
  reviewCount: number;
  similar: Listing[];
};

const asObject = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

export async function getListingDetail(category: string, slug: string): Promise<ListingDetails | null> {
  const normalizedCategory = categoryMap[category];
  if (!normalizedCategory) return null;
  const listings = await getListings();
  const listing = listings.find((item) =>
    item.category === normalizedCategory && (listingSlug(item.title) === slug || item.id === slug)
  );
  if (!listing) return null;

  let details: Record<string, unknown> = {};
  let houseRules: string[] = [];
  let policies: Record<string, unknown> = {};
  let dateBlocks: DateBlock[] = [];
  let reviewCount = 0;

  if (process.env.DATABASE_URL) {
    try {
      const { db } = await import("./db");
      const row = await db.listing.findUnique({
        where: { id: listing.id },
        include: {
          blocks: { orderBy: { start: "asc" } },
          bookings: {
            where: { status: { in: [...ACTIVE_BOOKINGS] } },
            select: { start: true, end: true },
          },
          reviews: { where: { approved: true }, select: { id: true } },
        },
      });
      if (row) {
        details = asObject(row.details);
        houseRules = row.houseRules ?? [];
        policies = asObject(row.policies);
        dateBlocks = [
          ...row.blocks.map((block) => ({ start: block.start.toISOString(), end: block.end.toISOString(), source: "blocked" as const })),
          ...row.bookings.map((booking) => ({ start: booking.start.toISOString(), end: booking.end.toISOString(), source: "booked" as const })),
        ].sort((a, b) => a.start.localeCompare(b.start));
        reviewCount = row.reviews.length;
      }
    } catch (error) {
      // Keep the public detail page readable during staged database migrations.
      console.error("Listing detail metadata could not be loaded", error);
    }
  }

  const similar = listings
    .filter((item) => item.category === normalizedCategory && item.id !== listing.id)
    .slice(0, 3);
  return { listing, details, houseRules, policies, dateBlocks, reviewCount, similar };
}
