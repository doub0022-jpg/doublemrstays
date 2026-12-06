import { NextResponse } from "next/server";
import { SITE } from "@/lib/config";
import {enforceRateLimit,sameOriginPost,rateLimitResponse} from "@/lib/rate-limit";
// Requires RESEND_API_KEY and ENQUIRY_FROM (a verified sender) in .env. Never exposed to the browser.
const hits = new Map<string, number[]>(); // in-memory limiter: use Upstash/Redis if you run several server instances
export async function POST(req: Request) {
  if(!sameOriginPost(req))return NextResponse.json({error:"Cross-origin request rejected."},{status:403});\n  const rate=await enforceRateLimit(req,"enquiry-create",5);if(!rate.allowed)return rateLimitResponse(rate);\n
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown", now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  if (recent.length >= 5) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  hits.set(ip, [...recent, now]);
  const b = await req.json().catch(() => null);
  if (b?.website) return NextResponse.json({ ok: true }); // honeypot field
  if (JSON.stringify(b ?? {}).length > 5000) return NextResponse.json({ error: "Too large" }, { status: 413 });
  if (!b?.name || !b?.email || !b?.phone || !b?.service) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  if (process.env.DATABASE_URL) { const { db } = await import("@/lib/db"); await db.enquiry.create({ data: { name: String(b.name), email: String(b.email), phone: String(b.phone), service: String(b.service), details: b } }).catch(() => {}); }
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "Email not configured" }, { status: 503 });
  const esc = (s: unknown) => String(s ?? "").replace(/[<>&]/g, "");
  const html = Object.entries(b).map(([k, v]) => `<p><b>${esc(k)}:</b> ${esc(v)}</p>`).join("");
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.ENQUIRY_FROM, to: SITE.email, reply_to: b.email, subject: `Enquiry: ${esc(b.service)}`, html }) });
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Send failed" }, { status: 502 });
}
