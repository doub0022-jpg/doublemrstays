"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { supabaseServer } from "@/lib/supabase/server";
import { isAvailable } from "@/lib/booking";
import { TRANSITIONS } from "@/lib/transitions";
import type { BookingStatus, Category } from "@prisma/client";
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export async function saveListing(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  const dest = await db.destination.upsert({ where: { name: s(fd, "destination") }, update: {}, create: { name: s(fd, "destination") } });
  const sb = await supabaseServer(); const urls: string[] = [];
  for (const f of fd.getAll("photos")) {
    if (!(f instanceof File) || f.size === 0 || !f.type.startsWith("image/") || f.size > 5_000_000) continue;
    const path = `${crypto.randomUUID()}.${f.type.split("/")[1]}`;
    const { error } = await sb.storage.from("listings").upload(path, f, { contentType: f.type });
    if (!error) urls.push(sb.storage.from("listings").getPublicUrl(path).data.publicUrl);
  }
  const data = { category: s(fd, "category") as Category, title: s(fd, "title"), type: s(fd, "type"), description: s(fd, "description"),
    priceKobo: Math.round(Number(s(fd, "price")) * 100), unit: s(fd, "unit"), capacity: Number(s(fd, "capacity")), bedrooms: s(fd, "bedrooms") ? Number(s(fd, "bedrooms")) : null,
    features: s(fd, "features").split(",").map((x) => x.trim()).filter(Boolean), verified: fd.get("verified") === "on", destinationId: dest.id };
  if (id) { const old = await db.listing.findUniqueOrThrow({ where: { id } }); await db.listing.update({ where: { id }, data: { ...data, images: [...old.images, ...urls] } }); }
  else await db.listing.create({ data: { ...data, images: urls } });
  revalidatePath("/", "layout"); redirect("/admin/listings");
}
export async function deleteListing(fd: FormData) {
  await requireAdmin(); const id = s(fd, "id");
  if ((await db.booking.count({ where: { listingId: id } })) > 0) return; // keep history: unverify instead of deleting
  await db.availabilityBlock.deleteMany({ where: { listingId: id } }); await db.listing.delete({ where: { id } }); revalidatePath("/admin/listings");
}
export async function blockDates(fd: FormData) {
  await requireAdmin();
  await db.availabilityBlock.create({ data: { listingId: s(fd, "id"), start: new Date(s(fd, "start")), end: new Date(s(fd, "end")), reason: s(fd, "reason") || null } });
  revalidatePath("/admin/listings");
}
export async function setBookingStatus(fd: FormData) {
  await requireAdmin();
  const b = await db.booking.findUniqueOrThrow({ where: { id: s(fd, "id") } }); const next = s(fd, "status") as BookingStatus;
  if (!TRANSITIONS[b.status].includes(next)) return;
  const rawTotal = s(fd, "total");
  const total = rawTotal ? Math.round(Number(rawTotal) * 100) : b.totalKobo;
  if (next === "APPROVED") {
    if (!Number.isSafeInteger(total) || !total || total <= 0) return;
    // Recheck availability and write the approval in one serializable transaction.
    // Concurrent approvals for overlapping dates cannot both pass this check.
    try {
      const approved = await db.$transaction(async (tx) => {
        const [blocks, overlaps] = await Promise.all([
          tx.availabilityBlock.count({ where: { listingId: b.listingId, start: { lt: b.end }, end: { gt: b.start } } }),
          tx.booking.count({ where: { id: { not: b.id }, listingId: b.listingId, status: { in: ["APPROVED", "DEPOSIT_PAID", "PAID", "CONFIRMED"] }, start: { lt: b.end }, end: { gt: b.start } } }),
        ]);
        if (blocks + overlaps > 0) return false;
        await tx.booking.update({ where: { id: b.id }, data: { status: next, totalKobo: total } });
        return true;
      }, { isolationLevel: "Serializable" });
      if (!approved) return;
    } catch { return; }
  } else {
    await db.booking.update({ where: { id: b.id }, data: { status: next, totalKobo: total } });
  }
  revalidatePath("/admin/bookings");
}
export async function addDestination(fd: FormData) {
  await requireAdmin(); const name = s(fd, "name"); if (!name) return;
  await db.destination.upsert({ where: { name }, update: { intro: s(fd, "intro") || null }, create: { name, intro: s(fd, "intro") || null } }); revalidatePath("/admin/destinations");
}
