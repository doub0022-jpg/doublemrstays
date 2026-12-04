import { NextResponse } from "next/server";
import { SITE } from "@/lib/config";

// This process-local limiter is a basic abuse barrier, not a distributed rate limiter.
// Use a shared store such as Redis/Upstash before scaling to multiple server instances.
const hits = new Map<string, number[]>();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 600_000);
  if (recent.length >= 5) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });

  const raw = await req.text();
  if (raw.length > 8_000) return NextResponse.json({ error: "Request is too large" }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  if (clean(b.website, 200)) return NextResponse.json({ ok: true });
  const name = clean(b.name, 120);
  const email = clean(b.email, 254).toLowerCase();
  const phone = clean(b.phone, 40);
  const service = clean(b.service, 120);
  if (!name || !email || !emailPattern.test(email) || !phone || !service) {
    return NextResponse.json({ error: "Please provide a valid name, email, phone number and service." }, { status: 400 });
  }
  if (/[\r\n]/.test(email) || /[\r\n]/.test(phone)) {
    return NextResponse.json({ error: "Invalid contact details." }, { status: 400 });
  }

  // Record the enquiry before attempting notification, so a mail-provider outage
  // cannot silently discard a customer's request.
  try {
    const { db } = await import("@/lib/db");
    const details = Object.fromEntries(
      Object.entries(b).filter(([key, value]) =>
        !["name", "email", "phone", "service", "website"].includes(key) && typeof value === "string"
      ).map(([key, value]) => [key.slice(0, 60), String(value).trim().slice(0, 1000)]),
    );
    await db.enquiry.create({
      data: { name, email, phone, service, details: { ...details } },
    });
  } catch {
    return NextResponse.json({ error: "We could not save your request. Please try again or contact the concierge." }, { status: 503 });
  }

  hits.set(ip, [...recent, now]);
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM;
  if (!key || !from) {
    return NextResponse.json({ ok: true, notificationPending: true }, { status: 202 });
  }

  const fields = { name, email, phone, service };
  const html = Object.entries({ ...fields, ...Object.fromEntries(
    Object.entries(b).filter(([k, v]) => !["name", "email", "phone", "service", "website"].includes(k) && typeof v === "string"),
  ) }).map(([k, v]) => `<p><b>${escapeHtml(k)}:</b> ${escapeHtml(String(v).slice(0, 1000))}</p>`).join("");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: SITE.email,
        reply_to: email,
        subject: `Concierge enquiry: ${service.replace(/[\r\n]/g, " ").slice(0, 100)}`,
        html,
      }),
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ ok: true, notificationPending: true }, { status: 202 });
  } catch {
    return NextResponse.json({ ok: true, notificationPending: true }, { status: 202 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
