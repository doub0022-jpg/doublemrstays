import { notFound } from "next/navigation";
import ListingForm from "@/components/ListingForm";
import { db } from "@/lib/db";
import { blockDates } from "../../actions";
export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = await db.listing.findUnique({ where: { id }, include: { destination: true, blocks: true } }); if (!l) notFound();
  return (<div><h1 className="mb-6 text-3xl">Edit listing</h1><ListingForm l={l} />
    <h2 className="mb-4 mt-12 text-2xl">Block dates (unavailable)</h2>
    <form action={blockDates} className="grid max-w-xl gap-3 sm:grid-cols-3"><input type="hidden" name="id" value={l.id} />
      <div><label className="label" htmlFor="start">From</label><input id="start" name="start" type="date" required className="field" /></div>
      <div><label className="label" htmlFor="end">To</label><input id="end" name="end" type="date" required className="field" /></div>
      <div><label className="label" htmlFor="reason">Reason</label><input id="reason" name="reason" className="field" /></div>
      <button className="btn-dark sm:col-span-3">Block dates</button></form>
    <ul className="mt-4 text-sm">{l.blocks.map((b) => <li key={b.id}>{b.start.toDateString()} to {b.end.toDateString()} {b.reason}</li>)}</ul></div>);
}
