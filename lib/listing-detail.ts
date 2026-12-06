import { getListings } from "./listings";
import type { Listing, Category } from "./types";

const slugify = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const listingSlug = slugify;
const categoryMap: Record<string, Category> = { stays: "stays", cars: "mobility", mobility: "mobility", yachts: "cruises", cruises: "cruises", experiences: "experiences" };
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

export async function getListingDetail(category: string, slug: string): Promise<ListingDetails | null> {
  const normalizedCategory = categoryMap[category];
  if (!normalizedCategory) return null;
  const listings = await getListings();
  const listing = listings.find((item) =>
    item.category === normalizedCategory && (slugify(item.title) === slug || item.id === slug)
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
          blocks: true,
          bookings: { where: { status: { in: [...ACTIVE_BOOKINGS] } }, select: { start: true, end: true } },
          reviews: { where: { approved: true }, select: { id: true } },
        },
      });
      if (row) {
        const rawDetails = row.details;
        details = rawDetails && typeof rawDetails === "object" && !Array.isArray(rawDetails) ? rawDetails as Record<string, unknown> : {};
        houseRules = row.houseRules ?? [];
        const rawPolicies = row.policies;
        policies = rawPolicies && typeof rawPolicies === "object" && !Array.isArray(rawPolicies) ? rawPolicies as Record<string, unknown> : {};
        dateBlocks = [
          ...row.blocks.map((block) => ({ start: block.start.toISOString(), end: block.end.toISOString(), source: "blocked" as const })),
          ...row.bookings.map((booking) => ({ start: booking.start.toISOString(), end: booking.end.toISOString(), source: "booked" as const })),
        ];
        reviewCount = row.reviews.length;
      }
    } catch {
      // Detail pages remain readable if optional detail columns have not yet been migrated.
    }
  }

  const similar = listings.filter((item) => item.category === normalizedCategory && item.id !== listing.id).slice(0, 3);
  return { listing, details, houseRules, policies, dateBlocks, reviewCount, similar };
}
