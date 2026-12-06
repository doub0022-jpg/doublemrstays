"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { supabaseServer } from "@/lib/supabase/server";
import { TRANSITIONS } from "@/lib/transitions";
import type { BookingStatus, Category } from "@prisma/client";
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export async function saveListing(fd: FormData) {
  await requireAdmin();
  const id = s(fd, "id");
  const category = s(fd, "category");
  const title = s(fd, "title");
  const destinationName = s(fd, "destination");
  const type = s(fd, "type");
  const description = s(fd, "description");
  const priceNaira = Number(s(fd, "price"));
  const capacity = Number(s(fd, "capacity"));
  const bedroomsValue = s(fd, "bedrooms");
  const bedrooms = bedroomsValue ? Number(bedroomsValue) : null;
  const unit = s(fd, "unit");
  const features = s(fd, "features").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 20);
  if (!["STAYS", "MOBILITY", "CRUISES", "EXPERIENCES"].includes(category) ||
      title.length < 3 || title.length > 120 || !destinationName || destinationName.length > 80 ||
      !type || type.length > 80 || description.length < 20 || description.length > 5000 ||
      !Number.isFinite(priceNaira) || priceNaira <= 0 || !Number.isSafeInteger(Math.round(priceNaira * 100)) ||
      !Number.isInteger(capacity) || capacity < 1 || capacity > 1000 ||
      (bedrooms !== null && (!Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 100)) ||
      !["night", "day", "trip", "hour", "person"].includes(unit)) return;
  const dest = await db.destination.upsert({ where: { name: destinationName }, update: {}, create: { name: destinationName } });
  const sb = await supabaseServer();
  const urls: string[] = [];
  const mimeExt: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
  for (const f of fd.getAll("photos")) {
    if (!(f instanceof File) || f.size === 0) continue;
    const ext = mimeExt[f.type];
    if (!ext || f.size > 5_000_000) continue;
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await sb.storage.from("listings").upload(path, f, { contentType: f.type });
    if (error) return;
    urls.push(sb.storage.from("listings").getPublicUrl(path).data.publicUrl);
  }
  const data = { category: category as Category, title, type, description,
    priceKobo: Math.round(priceNaira * 100), unit, capacity, bedrooms,
    features, verified: fd.get("verified") === "on", destinationId: dest.id };
  if (id) {
    const old = await db.listing.findUniqueOrThrow({ where: { id } });
    await db.listing.update({ where: { id }, data: { ...data, images: [...old.images, ...urls] } });
  } else {
    await db.listing.create({ data: { ...data, images: urls } });
  }
  revalidatePath("/", "layout");
  redirect("/admin/listings");
}
export async function deleteListing(fd: FormData) {
  await requireAdmin(); const id = s(fd, "id");
  if ((await db.booking.count({ where: { listingId: id } })) > 0) {
    await db.listing.update({ where: { id }, data: { verified: false } });
    revalidatePath("/", "layout"); revalidatePath("/admin/listings"); return;
  }
  await db.availabilityBlock.deleteMany({ where: { listingId: id } });
  await db.listing.delete({ where: { id } });
  revalidatePath("/", "layout"); revalidatePath("/admin/listings");
}
export async function blockDates(fd: FormData) {
  await requireAdmin();
  const listingId = s(fd, "id"), start = new Date(s(fd, "start")), end = new Date(s(fd, "end"));
  if (!listingId || isNaN(+start) || isNaN(+end) || end <= start) return;
  await db.availabilityBlock.create({ data: { listingId, start, end, reason: s(fd, "reason").slice(0, 200) || null } });
  revalidatePath("/", "layout"); revalidatePath("/admin/listings");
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
