"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PHOTOS = 8;
const LISTING_TYPES = new Set(["stay", "hotel", "car", "cruise", "experience", "property", "service"]);

function textField(fd: FormData, key: string, max: number, required = false) {
  const value = fd.get(key);
  if (typeof value !== "string") {
    if (required) throw new Error(`${key} is required.`);
    return "";
  }
  const clean = value.trim();
  if (clean.length > max) throw new Error(`${key} is too long (maximum ${max} characters).`);
  if (required && !clean) throw new Error(`${key} is required.`);
  return clean;
}

function numericField(fd: FormData, key: string, min: number, max: number, optional = true) {
  const raw = textField(fd, key, 40);
  if (!raw) return optional ? null : min;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(`Enter a valid ${key} between ${min} and ${max}.`);
  }
  return value;
}

async function detectImageType(file: File): Promise<"image/jpeg" | "image/png" | "image/webp" | null> {
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) return null;
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  const webp = bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (jpeg) return "image/jpeg";
  if (png) return "image/png";
  if (webp) return "image/webp";
  return null;
}

export async function saveListing(fd: FormData) {
  const { user } = await requireRole("owner", "manager");
  const db = await supabaseServer();
  const id = textField(fd, "id", 80);
  const title = textField(fd, "title", 120, true);
  const description = textField(fd, "description", 5000);
  const city = textField(fd, "city", 100) || "Lagos";
  const area = textField(fd, "area", 100) || null;
  const listingType = textField(fd, "listing_type", 30);
  const priceUnit = textField(fd, "price_unit", 30) || null;
  const price = numericField(fd, "price_amount", 0, 1_000_000_000_000);
  const bedrooms = numericField(fd, "bedrooms", 0, 100);
  const bathrooms = numericField(fd, "bathrooms", 0, 100);
  const maxGuests = numericField(fd, "max_guests", 1, 500);
  const status = textField(fd, "status", 20) || "draft";

  if (!LISTING_TYPES.has(listingType)) throw new Error("Invalid listing category.");
  if (!["draft", "published", "paused"].includes(status)) throw new Error("Invalid listing status.");
  for (const [key, value] of Object.entries({ bedrooms, bathrooms, maxGuests })) {
    if (value !== null && !Number.isInteger(value)) throw new Error(`${key} must be a whole number.`);
  }

  const photos = fd.getAll("photos").filter((value): value is File => value instanceof File && value.size > 0);
  if (photos.length > MAX_PHOTOS) throw new Error(`Upload no more than ${MAX_PHOTOS} photos at a time.`);

  let listingId = id;
  const slug = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + crypto.randomUUID().slice(0, 8);
  const row = {
    owner_id: user.id,
    listing_type: listingType,
    ...(id ? {} : { slug }),
    title,
    description,
    city,
    area,
    price_amount: price,
    currency: "NGN",
    price_unit: priceUnit,
    bedrooms,
    bathrooms,
    max_guests: maxGuests,
    status,
    is_sample: fd.get("is_sample") === "on",
  };

  if (id) {
    const { data, error } = await db.from("listings").update(row).eq("id", id).select("id").maybeSingle();
    if (error) throw new Error("Listing update failed: " + error.message);
    if (!data) throw new Error("Listing not found or access denied.");
    listingId = data.id;
  } else {
    const { data, error } = await db.from("listings").insert(row).select("id").single();
    if (error) throw new Error("Listing creation failed: " + error.message);
    listingId = data.id;
  }

  for (const file of photos) {
    const detectedType = await detectImageType(file);
    if (!detectedType) throw new Error("Each photo must be a genuine JPG, PNG or WebP image under 5 MB.");
    if (file.type && file.type !== detectedType) throw new Error("A photo's declared file type does not match its contents.");
    const extension = detectedType === "image/jpeg" ? "jpg" : detectedType.split("/")[1];
    const storagePath = listingId + "/" + crypto.randomUUID() + "." + extension;
    const { error: uploadError } = await db.storage.from("hanny-listings").upload(storagePath, file, {
      contentType: detectedType,
      upsert: false,
    });
    if (uploadError) throw new Error("Image upload failed: " + uploadError.message);

    const { error: mediaError } = await db.from("listing_media").insert({
      listing_id: listingId,
      storage_path: storagePath,
      alt_text: title,
      sort_order: 0,
    });
    if (mediaError) {
      await db.storage.from("hanny-listings").remove([storagePath]);
      throw new Error("Image record could not be saved: " + mediaError.message);
    }
  }

  const { error: auditError } = await db.from("audit_log").insert({
    actor_id: user.id,
    action: id ? "listing.updated" : "listing.created",
    entity_type: "listing",
    entity_id: listingId,
    metadata: { title, status },
  });
  if (auditError) throw new Error("Listing saved, but its audit record failed: " + auditError.message);

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin?view=listings");
}
