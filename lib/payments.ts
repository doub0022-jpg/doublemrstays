import { createHmac, timingSafeEqual } from "crypto";
import { db } from "./db";
// All verification is server-side. The amount is taken from our database, never from the browser.
// Card details never touch this app: providers host the payment page.
export const paymentsEnabled = () => process.env.NEXT_PUBLIC_DEMO_MODE !== "false" ? false : !!(process.env.PAYSTACK_SECRET_KEY || process.env.FLUTTERWAVE_SECRET_KEY);
export async function initPaystack(bookingId: string, kind: "deposit" | "full") {
  const b = await db.booking.findUniqueOrThrow({ where: { id: bookingId }, include: { customer: true } });
  if (b.status !== "APPROVED" || !b.totalKobo) throw new Error("Booking not approved for payment");
  const amount = kind === "deposit" ? Math.round(b.totalKobo * 0.3) : b.totalKobo; // deposit % is a business decision: confirm before launch
  const r = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST",
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: b.customer.email, amount, reference: `${b.reference}-${kind}-${Date.now()}`, currency: "NGN" }) });
  return (await r.json()).data as { authorization_url: string; reference: string };
}
export async function verifyPaystack(reference: string) {
  if (!reference || !process.env.PAYSTACK_SECRET_KEY) return false;
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    cache: "no-store",
  });
  if (!response.ok) return false;
  const result = await response.json().catch(() => null);
  const transaction = result?.data;
  if (transaction?.status !== "success" || transaction.currency !== "NGN" || transaction.reference !== reference) return false;

  const parts = String(transaction.reference).split("-");
  const kind = parts[3];
  if (kind !== "deposit" && kind !== "full") return false;
  const bookingRef = parts.slice(0, 3).join("-");
  const booking = await db.booking.findUnique({ where: { reference: bookingRef } });
  if (!booking?.totalKobo || booking.status !== "APPROVED") return false;

  const expected = kind === "deposit" ? Math.round(booking.totalKobo * 0.3) : booking.totalKobo;
  // Paystack reports amounts in kobo. Require an exact match; overpayments are not silently accepted.
  if (!Number.isInteger(transaction.amount) || transaction.amount !== expected) return false;

  await db.payment.upsert({
    where: { providerRef: reference },
    update: {},
    create: { bookingId: booking.id, provider: "paystack", providerRef: reference, amountKobo: transaction.amount, kind, verifiedAt: new Date() },
  });
  await db.booking.update({ where: { id: booking.id }, data: { status: kind === "deposit" ? "DEPOSIT_PAID" : "PAID" } });
  return true;
}
export const validPaystackSignature = (raw: string, sig: string | null) => {
  if (!sig || !process.env.PAYSTACK_SECRET_KEY) return false;
  const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(raw).digest("hex");
  const supplied = Buffer.from(sig, "utf8");
  const calculated = Buffer.from(expected, "utf8");
  return supplied.length === calculated.length && timingSafeEqual(supplied, calculated);
};
// Flutterwave: implement verify via GET https://api.flutterwave.com/v3/transactions/{id}/verify with the same amount/currency checks.
