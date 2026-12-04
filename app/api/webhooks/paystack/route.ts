import { NextResponse } from "next/server";
import { paymentsEnabled, validPaystackSignature, verifyPaystack } from "@/lib/payments";

export async function POST(req: Request) {
  if (!paymentsEnabled()) return NextResponse.json({ error: "disabled" }, { status: 503 });
  const raw = await req.text();
  if (!validPaystackSignature(raw, req.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  if (event.event === "charge.success" && typeof event.data?.reference === "string") {
    await verifyPaystack(event.data.reference);
  }
  return NextResponse.json({ ok: true });
}
