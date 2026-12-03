import { saveListing } from "@/app/admin/actions";
type L = { id: string; category: string; title: string; type: string; description: string; priceKobo: number; unit: string; capacity: number; bedrooms: number | null; features: string[]; verified: boolean; destination?: { name: string } };
export default function ListingForm({ l }: { l?: L }) {
  const f = (n: string, label: string, v: string | number | undefined, t = "text") => (<div><label className="label" htmlFor={n}>{label}</label><input id={n} name={n} type={t} defaultValue={v} className="field" /></div>);
  return (
    <form action={saveListing} className="grid max-w-3xl gap-4 sm:grid-cols-2">
      <input type="hidden" name="id" defaultValue={l?.id} />
      <div><label className="label" htmlFor="category">Category</label><select id="category" name="category" defaultValue={l?.category ?? "STAYS"} className="field">{["STAYS", "MOBILITY", "CRUISES", "EXPERIENCES"].map((c) => <option key={c}>{c}</option>)}</select></div>
      {f("title", "Name", l?.title)}{f("destination", "Destination", l?.destination?.name)}{f("type", "Type (e.g. Penthouse, SUV)", l?.type)}
      {f("price", "Price (₦)", l ? l.priceKobo / 100 : undefined, "number")}{f("unit", "Per (night, day, trip)", l?.unit ?? "night")}
      {f("capacity", "Capacity (guests)", l?.capacity, "number")}{f("bedrooms", "Bedrooms (stays only)", l?.bedrooms ?? undefined, "number")}
      <div className="sm:col-span-2">{f("features", "Features, separated by commas", l?.features.join(", "))}</div>
      <div className="sm:col-span-2"><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={4} defaultValue={l?.description} className="field py-2" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="photos">Add photographs (images, max 5 MB each)</label><input id="photos" name="photos" type="file" accept="image/*" multiple className="field py-2" /></div>
      <label className="flex min-h-[44px] items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="verified" defaultChecked={l?.verified} /> Verified and available to show on the public site</label>
      <button className="btn-dark sm:col-span-2">Save listing</button>
    </form>
  );
}
