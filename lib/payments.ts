import { createHmac, timingSafeEqual } from "crypto";
import { db } from "./db";
// All verification is server-side. Amounts are read from our database, never from the browser.
// Card details never touch this app: Paystack hosts the payment page.
export const paymentsEnabled = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "false" && Boolean(process.env.PAYSTACK_SECRET_KEY);

export async function initPaystack(bookingId: string, kind: "deposit" | "full") {
  if (!process.env.PAYSTACK_SECRET_KEY) throw new Error("Paystack is not configured");
  const booking = await db.booking.findUniqueOrThrow({
    where: { id: bookingId },
    include: { customer: true },
  });
  if (booking.status !== "APPROVED" || !booking.totalKobo || booking.totalKobo <= 0) {
    throw new Error("Booking is not approved for payment");
  }

  // Deposit percentage is currently 30%; confirm the commercial policy before launch.
  const amount = kind === "deposit" ? Math.round(booking.totalKobo * 0.3) : booking.totalKobo;
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: booking.customer.email,
      amount,
      reference: `${booking.reference}-${kind}-${Date.now()}`,
      currency: "NGN",
    }),
    cache: "no-store",
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.status !== true || !result?.data?.authorization_url || !result?.data?.reference) {
    throw new Error("Paystack could not initialise this payment");
  }
  return result.data as { authorization_url: string; reference: string };
}

export async function verifyPaystack(reference: string) {
  if (!reference || !process.env.PAYSTACK_SECRET_KEY) return false;
  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
      cache: "no-store",
    },
  );
  if (!response.ok) return false;
  const result = await response.json().catch(() => null);
  const transaction = result?.data;
  if (
    transaction?.status !== "success" ||
    transaction.currency !== "NGN" ||
    transaction.reference !== reference
  ) return false;

  const parts = reference.split("-");
  const kind = parts[3];
  if (kind !== "deposit" && kind !== "full") return false;
  const bookingRef = parts.slice(0, 3).join("-");
  const booking = await db.booking.findUnique({ where: { reference: bookingRef } });
  if (!booking?.totalKobo || booking.status !== "APPROVED") return false;

  const expected = kind === "deposit" ? Math.round(booking.totalKobo * 0.3) : booking.totalKobo;
  if (!Number.isInteger(transaction.amount) || transaction.amount !== expected) return false;

  await db.payment.upsert({
    where: { providerRef: reference },
    update: {},
    create: {
      bookingId: booking.id,
      provider: "paystack",
      providerRef: reference,
      amountKobo: transaction.amount,
      kind,
      verifiedAt: new Date(),
    },
  });
  await db.booking.update({
    where: { id: booking.id },
    data: { status: kind === "deposit" ? "DEPOSIT_PAID" : "PAID" },
  });
  return true;
}

export const validPaystackSignature = (raw: string, signature: string | null) => {
  if (!signature || !process.env.PAYSTACK_SECRET_KEY) return false;
  const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(raw).digest("hex");
  const supplied = Buffer.from(signature, "utf8");
  const calculated = Buffer.from(expected, "utf8");
  return supplied.length === calculated.length && timingSafeEqual(supplied, calculated);
};

// Flutterwave is intentionally not enabled until its own server-side verification is implemented.
