import { NextResponse, type NextRequest } from "next/server";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body: unknown = await request.json().catch(() => ({}));
  const candidate = body && typeof body === "object" && "listingIds" in body
    ? (body as { listingIds?: unknown }).listingIds
    : undefined;
  const rawIds: string[] = Array.isArray(candidate)
    ? candidate.filter((id: unknown): id is string => typeof id === "string" && id.length > 0 && id.length < 128)
    : [];
  const ids: string[] = [...new Set<string>(rawIds)].slice(0, 200);
  if (ids.length) {
    const listings = await db.listing.findMany({ where: { id: { in: ids }, verified: true }, select: { id: true } });
    await db.favourite.createMany({ data: listings.map((listing) => ({ customerId: customer.id, listingId: listing.id })), skipDuplicates: true });
    return NextResponse.json({ merged: listings.length, mergedIds: listings.map((listing) => listing.id) });
  }
  return NextResponse.json({ merged: 0, mergedIds: [] as string[] });
}
