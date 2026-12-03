import { db } from "./db";
import type { BookingStatus } from "@prisma/client";
export const newReference = () => "DMR-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
export { TRANSITIONS } from "./transitions";
import type { BookingStatus as _B } from "@prisma/client";
const HOLDING: BookingStatus[] = ["APPROVED", "DEPOSIT_PAID", "PAID", "CONFIRMED"];
export async function isAvailable(listingId: string, start: Date, end: Date) {
  const [blocks, bookings] = await Promise.all([
    db.availabilityBlock.count({ where: { listingId, start: { lt: end }, end: { gt: start } } }),
    db.booking.count({ where: { listingId, status: { in: HOLDING }, start: { lt: end }, end: { gt: start } } }),
  ]);
  return blocks + bookings === 0;
}
