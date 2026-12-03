import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { isAvailable, newReference } from "@/lib/booking";
export async function POST(req: Request) {
  const c = await getCustomer(); if (!c) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const b = await req.json().catch(() => null);
  const start = new Date(b?.start), end = new Date(b?.end), guests = Number(b?.guests);
  if (!b?.listingId || isNaN(+start) || isNaN(+end) || end <= start || start < new Date() || !Number.isInteger(guests) || !(guests > 0)) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const listing = await db.listing.findFirst({ where: { id: b.listingId, verified: true } });
  if (!listing || guests > listing.capacity) return NextResponse.json({ error: "Listing unavailable" }, { status: 404 });
  // Soft check only: the request is stored as REQUESTED and an administrator verifies availability before approving.
  const looksFree = await isAvailable(listing.id, start, end);
  const booking = await db.booking.create({ data: { reference: newReference(), customerId: c.id, listingId: listing.id, start, end, guests, notes: b.notes ? String(b.notes).slice(0, 1000) : null } });
  return NextResponse.json({ reference: booking.reference, status: booking.status, looksFree });
}
