import { createHmac, timingSafeEqual } from "crypto";
import { db } from "./db";

// Amounts are derived from the persisted booking, never from browser input.
// Paystack hosts checkout; card details never pass through this application.
export const paymentsEnabled = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "false" && Boolean(process.env.PAYSTACK_SECRET_KEY);

type PaymentKind = "deposit" | "full";

function parsePaymentReference(reference: string): { bookingRef: string; kind: PaymentKind } | null {
  const match = /^(DMR-[A-Z0-9]+)--(deposit|full)--[0-9]+$/.exec(reference);
  if (!match) return null;
  return { bookingRef: match[1], kind: match[2] as PaymentKind };
}

async function amountDue(bookingId: string, totalKobo: number, kind: PaymentKind) {
  const payments = await db.payment.findMany({
    where: { bookingId, provider: "paystack", verifiedAt: { not: null } },
    select: { amountKobo: true, kind: true },
  });
  const paid = payments.reduce((sum, payment) => sum + payment.amountKobo, 0);
  if (paid >= totalKobo) return 0;
  if (kind === "deposit") {
    if (paid > 0) return 0;
    return Math.round(totalKobo * 0.3);
  }
  return totalKobo - paid;
}

export async function initPaystack(bookingId: string, kind: PaymentKind, callbackUrl?: string) {
  if (!process.env.PAYSTACK_SECRET_KEY) throw new Error("Paystack is not configured");
  const booking = await db.booking.findUniqueOrThrow({
    where: { id: bookingId },
    include: { customer: true },
  });
  const allowed =
    kind === "deposit"
      ? booking.status === "APPROVED"
      : booking.status === "APPROVED" || booking.status === "DEPOSIT_PAID";
  if (!allowed || !booking.totalKobo || booking.totalKobo <= 0) {
    throw new Error("Booking is not eligible for this payment");
  }

  const amount = await amountDue(booking.id, booking.totalKobo, kind);
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error("No balance is due for this payment");

  const reference = `${booking.reference}--${kind}--${Date.now()}`;
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: booking.customer.email,
      amount,
      reference,
      currency: "NGN",
      ...(callbackUrl ? { callback_url: callbackUrl } : {}),
    }),
    cache: "no-store",
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.status !== true || !result?.data?.authorization_url || result?.data?.reference !== reference) {
    throw new Error("Paystack could not initialise this payment");
  }
  return result.data as { authorization_url: string; reference: string };
}

export async function verifyPaystack(reference: string) {
  if (!reference || !process.env.PAYSTACK_SECRET_KEY) return false;
  const parsed = parsePaymentReference(reference);
  if (!parsed) return false;

  // Paystack can send both a webhook and a browser return for one charge.
  // Treat a previously verified reference as successful without reprocessing it.
  const existing = await db.payment.findUnique({
    where: { providerRef: reference },
    select: { verifiedAt: true },
  });
  if (existing?.verifiedAt) return true;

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

  const booking = await db.booking.findUnique({ where: { reference: parsed.bookingRef } });
  if (!booking?.totalKobo) return false;
  const allowed =
    parsed.kind === "deposit"
      ? booking.status === "APPROVED"
      : booking.status === "APPROVED" || booking.status === "DEPOSIT_PAID";
  if (!allowed) return false;

  const expected = await amountDue(booking.id, booking.totalKobo, parsed.kind);
  if (!expected || !Number.isSafeInteger(transaction.amount) || transaction.amount !== expected) return false;

  await db.payment.upsert({
    where: { providerRef: reference },
    update: { verifiedAt: new Date() },
    create: {
      bookingId: booking.id,
      provider: "paystack",
      providerRef: reference,
      amountKobo: transaction.amount,
      kind: parsed.kind,
      verifiedAt: new Date(),
    },
  });
  await db.booking.update({
    where: { id: booking.id },
    data: { status: parsed.kind === "deposit" ? "DEPOSIT_PAID" : "PAID" },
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

// Flutterwave remains disabled until its own server-side verification is implemented.
