import { NextResponse } from "next/server";
import { paymentsEnabled, verifyPaystack } from "@/lib/payments";
export async function POST(req: Request) {
  if (!paymentsEnabled()) return NextResponse.json({ error: "Payments are disabled in demo mode" }, { status: 503 });
  const { reference } = await req.json().catch(() => ({}));
  return NextResponse.json({ ok: reference ? await verifyPaystack(reference) : false });
}
