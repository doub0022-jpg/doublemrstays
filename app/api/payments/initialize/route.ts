import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { initPaystack, paymentsEnabled } from "@/lib/payments";

export async function POST(req: Request) {
  if (!paymentsEnabled()) {
    return NextResponse.json({ error: "Payments are unavailable while the site is in demo mode." }, { status: 503 });
  }
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const bookingId = typeof body?.bookingId === "string" ? body.bookingId : "";
  const kind = body?.kind === "deposit" || body?.kind === "full" ? body.kind : null;
  if (!bookingId || !kind) {
    return NextResponse.json({ error: "A valid booking and payment type are required." }, { status: 400 });
  }

  const booking = await db.booking.findFirst({
    where: { id: bookingId, customerId: customer.id },
    select: { id: true },
  });
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
    if (!siteUrl || !siteUrl.startsWith("https://")) throw new Error("A trusted HTTPS site URL is required");
    const callbackUrl = new URL("/account", siteUrl).toString();
    const payment = await initPaystack(booking.id, kind, callbackUrl);
    return NextResponse.json({ authorizationUrl: payment.authorization_url, reference: payment.reference });
  } catch {
    return NextResponse.json({ error: "We could not start your payment. Please try again or contact the concierge." }, { status: 502 });
  }
}
