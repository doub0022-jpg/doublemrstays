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
  const category = s(fd, "category");
  const price = Number(s(fd, "price"));
  const capacity = Number(s(fd, "capacity"));
  if (
    !s(fd, "title") ||
    !s(fd, "type") ||
    !s(fd, "description") ||
    !s(fd, "destination") ||
    !["STAYS", "MOBILITY", "CRUISES", "EXPERIENCES"].includes(category) ||
    !Number.isFinite(price) || price <= 0 ||
    !Number.isInteger(capacity) || capacity < 1
  ) return;

  const dest = await db.destination.upsert({
    where: { name: s(fd, "destination") },
    update: {},
    create: { name: s(fd, "destination") },
  });
  const sb = await supabaseServer();
  const urls: string[] = [];
  for (const file of fd.getAll("photos")) {
    if (!(file instanceof File) || file.size === 0 || !file.type.startsWith("image/") || file.size > 5_000_000) continue;
    const extension = file.type.split("/")[1];
    if (!["jpeg", "png", "webp", "gif"].includes(extension)) continue;
    const path = `${crypto.randomUUID()}.${extension}`;
    const { error } = await sb.storage.from("listings").upload(path, file, { contentType: file.type });
    if (!error) urls.push(sb.storage.from("listings").getPublicUrl(path).data.publicUrl);
  }
  const bedroomsValue = s(fd, "bedrooms");
  const bedrooms = bedroomsValue ? Number(bedroomsValue) : null;
  if (bedrooms !== null && (!Number.isInteger(bedrooms) || bedrooms < 0)) return;

  const data = {
    category: category as Category,
    title: s(fd, "title").slice(0, 160),
    type: s(fd, "type").slice(0, 80),
    description: s(fd, "description").slice(0, 5000),
    priceKobo: Math.round(price * 100),
    unit: s(fd, "unit").slice(0, 80),
    capacity,
    bedrooms,
    features: s(fd, "features").split(",").map((value) => value.trim()).filter(Boolean).slice(0, 30),
    verified: fd.get("verified") === "on",
    destinationId: dest.id,
  };
  if (!Number.isSafeInteger(data.priceKobo) || data.priceKobo <= 0) return;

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
  await requireAdmin();
  const id = s(fd, "id");
  if (!id || (await db.booking.count({ where: { listingId: id } })) > 0) return;
  await db.availabilityBlock.deleteMany({ where: { listingId: id } });
  await db.listing.delete({ where: { id } });
  revalidatePath("/admin/listings");
}

export async function blockDates(fd: FormData) {
  await requireAdmin();
  const listingId = s(fd, "id");
  const start = new Date(s(fd, "start"));
  const end = new Date(s(fd, "end"));
  if (!listingId || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return;
  const listing = await db.listing.findUnique({ where: { id: listingId }, select: { id: true } });
  if (!listing) return;
  await db.availabilityBlock.create({
    data: { listingId, start, end, reason: s(fd, "reason").slice(0, 500) || null },
  });
  revalidatePath("/admin/listings");
}

export async function setBookingStatus(fd: FormData) {
  await requireAdmin();
  const booking = await db.booking.findUniqueOrThrow({ where: { id: s(fd, "id") } });
  const next = s(fd, "status") as BookingStatus;
  if (!TRANSITIONS[booking.status].includes(next)) return;

  const rawTotal = s(fd, "total");
  const total = rawTotal ? Number(rawTotal) : booking.totalKobo ? booking.totalKobo / 100 : null;
  if (rawTotal && (!Number.isFinite(total) || (total ?? 0) <= 0)) return;
  const totalKobo = total === null ? null : Math.round(total * 100);
  if (totalKobo !== null && (!Number.isSafeInteger(totalKobo) || totalKobo <= 0)) return;

  if (next === "APPROVED") {
    if (!totalKobo || !(await isAvailable(booking.listingId, booking.start, booking.end))) return;
  }
  await db.booking.update({
    where: { id: booking.id },
    data: { status: next, totalKobo },
  });
  revalidatePath("/admin/bookings");
}

export async function addDestination(fd: FormData) {
  await requireAdmin();
  const name = s(fd, "name").slice(0, 100);
  if (!name) return;
  await db.destination.upsert({
    where: { name },
    update: { intro: s(fd, "intro").slice(0, 1000) || null },
    create: { name, intro: s(fd, "intro").slice(0, 1000) || null },
  });
  revalidatePath("/admin/destinations");
}
