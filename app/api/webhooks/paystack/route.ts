import { NextResponse } from "next/server";
import { paymentsEnabled, validPaystackSignature, verifyPaystack } from "@/lib/payments";
export async function POST(req: Request) {
  if (!paymentsEnabled()) return NextResponse.json({ error: "disabled" }, { status: 503 });
  const raw = await req.text();
  if (!validPaystackSignature(raw, req.headers.get("x-paystack-signature"))) return NextResponse.json({ error: "bad signature" }, { status: 401 });
  const e = JSON.parse(raw);
  if (e.event === "charge.success") await verifyPaystack(e.data.reference); // re-verify with Paystack, never trust the payload alone
  return NextResponse.json({ ok: true });
}
