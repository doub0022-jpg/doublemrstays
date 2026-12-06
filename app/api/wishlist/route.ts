import { NextResponse, type NextRequest } from "next/server";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const listingId = typeof body.listingId === "string" ? body.listingId : "";
  if (!listingId) return NextResponse.json({ error: "Listing ID required" }, { status: 400 });
  const listing = await db.listing.findFirst({ where: { id: listingId, verified: true }, select: { id: true } });
  if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  await db.favourite.upsert({ where: { customerId_listingId: { customerId: customer.id, listingId } }, update: {}, create: { customerId: customer.id, listingId } });
  return NextResponse.json({ saved: true });
}

export async function DELETE(request: NextRequest) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const listingId = typeof body.listingId === "string" ? body.listingId : "";
  if (!listingId) return NextResponse.json({ error: "Listing ID required" }, { status: 400 });
  await db.favourite.deleteMany({ where: { customerId: customer.id, listingId } });
  return NextResponse.json({ saved: false });
}
