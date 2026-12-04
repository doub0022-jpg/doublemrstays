import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { paymentsEnabled, verifyPaystack } from "@/lib/payments";

export async function POST(req: Request) {
  if (!paymentsEnabled()) {
    return NextResponse.json({ error: "Payments are disabled in demo mode." }, { status: 503 });
  }
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const reference = typeof body?.reference === "string" ? body.reference.trim() : "";
  if (!reference || reference.length > 160) {
    return NextResponse.json({ error: "A valid payment reference is required." }, { status: 400 });
  }

  const payment = await db.payment.findUnique({
    where: { providerRef: reference },
    include: { booking: { select: { customerId: true } } },
  });
  if (payment) {
    if (payment.booking.customerId !== customer.id) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  }

  const bookingReference = reference.split("-").slice(0, 3).join("-");
  const booking = await db.booking.findFirst({
    where: { reference: bookingReference, customerId: customer.id },
    select: { id: true },
  });
  if (!booking) return NextResponse.json({ error: "Payment not found." }, { status: 404 });

  const ok = await verifyPaystack(reference);
  return NextResponse.json({ ok });
}
