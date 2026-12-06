import { createHmac, timingSafeEqual } from "crypto";
import { db } from "./db";
import { parsePaymentReference } from "./payment-reference";
export const paymentsEnabled = () => process.env.NEXT_PUBLIC_DEMO_MODE === "false" && !!process.env.PAYSTACK_SECRET_KEY;
export async function initPaystack(bookingId: string, kind: "deposit" | "full") {
 if (!paymentsEnabled()) throw new Error("Payments are not enabled");
 const b = await db.booking.findUniqueOrThrow({ where: { id: bookingId }, include: { customer: true } });
 if (b.status !== "APPROVED" || !b.totalKobo) throw new Error("Booking not approved for payment");
 const amount = kind === "deposit" ? Math.round(b.totalKobo * 0.3) : b.totalKobo;
 const response = await fetch("https://api.paystack.co/transaction/initialize", { method:"POST", headers:{ Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY, "Content-Type":"application/json" }, body:JSON.stringify({ email:b.customer.email, amount, reference:b.reference+"-"+kind+"-"+Date.now(), currency:"NGN" }), cache:"no-store" });
 const payload = await response.json().catch(() => null);
 if (!response.ok || !payload?.status || !payload?.data?.authorization_url || !payload?.data?.reference) throw new Error("Payment provider could not initialize this transaction");
 return payload.data as { authorization_url:string; reference:string };
}
export async function verifyPaystack(reference: string) {
 if (!reference || !process.env.PAYSTACK_SECRET_KEY) return false;
 const response = await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference), { headers:{ Authorization:"Bearer "+process.env.PAYSTACK_SECRET_KEY }, cache:"no-store" });
 if (!response.ok) return false;
 const result = await response.json().catch(() => null);
 const transaction = result?.data;
 if (transaction?.status !== "success" || transaction.currency !== "NGN" || transaction.reference !== reference) return false;
 const parsed = parsePaymentReference(reference);
 if (!parsed) return false;
 const booking = await db.booking.findUnique({ where:{ reference:parsed.bookingReference } });
 if (!booking?.totalKobo) return false;
 const expected = parsed.kind === "deposit" ? Math.round(booking.totalKobo * 0.3) : booking.totalKobo;
 if (!Number.isInteger(transaction.amount) || transaction.amount !== expected) return false;
 const existing = await db.payment.findUnique({ where:{ providerRef:reference } });
 if (existing) return existing.bookingId === booking.id && existing.amountKobo === expected;
 if (booking.status !== "APPROVED") return false;
 await db.payment.create({ data:{ bookingId:booking.id, provider:"paystack", providerRef:reference, amountKobo:transaction.amount, kind:parsed.kind, verifiedAt:new Date() } });
 await db.booking.update({ where:{ id:booking.id }, data:{ status:parsed.kind === "deposit" ? "DEPOSIT_PAID" : "PAID" } });
 return true;
}
export const validPaystackSignature = (raw:string, sig:string|null) => {
 if (!sig || !process.env.PAYSTACK_SECRET_KEY) return false;
 const expected = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(raw).digest("hex");
 const supplied = Buffer.from(sig,"utf8"), calculated = Buffer.from(expected,"utf8");
 return supplied.length === calculated.length && timingSafeEqual(supplied,calculated);
};
