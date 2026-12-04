import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { isAvailable, newReference } from "@/lib/booking";

export async function POST(req: Request) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const raw = await req.text();
  if (raw.length > 8_000) return NextResponse.json({ error: "Request is too large" }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const listingId = typeof b.listingId === "string" ? b.listingId.trim() : "";
  const startValue = typeof b.start === "string" ? b.start : "";
  const endValue = typeof b.end === "string" ? b.end : "";
  const start = new Date(startValue);
  const end = new Date(endValue);
  const guests = typeof b.guests === "number" ? b.guests : Number.NaN;
  const notes = typeof b.notes === "string" ? b.notes.trim().slice(0, 1000) : "";

  if (
    !listingId || listingId.length > 128 ||
    !startValue || !endValue ||
    !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) ||
    end <= start || start < new Date() ||
    !Number.isSafeInteger(guests) || guests < 1 || guests > 100
  ) {
    return NextResponse.json({ error: "Please provide valid dates and guest details." }, { status: 400 });
  }

  const listing = await db.listing.findFirst({
    where: { id: listingId, verified: true },
    select: { id: true, capacity: true },
  });
  if (!listing || guests > listing.capacity) {
    return NextResponse.json({ error: "This listing is unavailable for the requested party size." }, { status: 404 });
  }

  // Requests remain unconfirmed until an administrator checks and approves availability.
  const looksFree = await isAvailable(listing.id, start, end);
  const booking = await db.booking.create({
    data: {
      reference: newReference(),
      customerId: customer.id,
      listingId: listing.id,
      start,
      end,
      guests,
      notes: notes || null,
    },
    select: { reference: true, status: true },
  });
  return NextResponse.json({ reference: booking.reference, status: booking.status, looksFree }, { status: 201 });
}
