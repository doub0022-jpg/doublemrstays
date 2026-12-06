import { db } from "@/lib/db";
import { TRANSITIONS } from "@/lib/transitions";
import { setBookingStatus } from "../actions";
export default async function Bookings() {
  const rows = await db.booking.findMany({ include: { listing: true, customer: true }, orderBy: { createdAt: "desc" } });
  return (<div><h1 className="mb-6 text-3xl">Booking requests</h1><ul className="space-y-4">{rows.map((b) => (
    <li key={b.id} className="border border-charcoal/10 bg-white p-4 text-sm">
      <p className="font-medium">{b.reference} · {b.listing.title} · <span className="uppercase tracking-widest text-gold-dark">{b.status.replace("_", " ")}</span></p>
      <p className="text-charcoal/70">{b.customer?.name ?? b.guestName ?? "Guest"} ({b.customer?.email ?? b.guestEmail ?? "No email"}) · {b.start.toDateString()} to {b.end.toDateString()} · {b.guests} guests</p>
      {TRANSITIONS[b.status].length > 0 && (<form action={setBookingStatus} className="mt-3 flex flex-wrap items-end gap-2"><input type="hidden" name="id" value={b.id} />
        <select name="status" aria-label="New status" className="field w-auto">{TRANSITIONS[b.status].map((t) => <option key={t}>{t}</option>)}</select>
        <input name="total" type="number" placeholder="Total price (₦)" defaultValue={b.totalKobo ? b.totalKobo / 100 : undefined} aria-label="Total price in naira" className="field w-44" />
        <button className="btn-dark">Update</button></form>)}</li>))}</ul>
    {rows.length === 0 && <p className="text-charcoal/70">No requests yet.</p>}</div>);
}
