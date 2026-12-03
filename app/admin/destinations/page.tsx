import { db } from "@/lib/db";
import { addDestination } from "../actions";
export default async function Destinations() {
  const rows = await db.destination.findMany({ orderBy: { name: "asc" } });
  return (<div><h1 className="mb-6 text-3xl">Destinations</h1>
    <form action={addDestination} className="mb-8 grid max-w-xl gap-3"><div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required className="field" /></div>
      <div><label className="label" htmlFor="intro">Short introduction</label><textarea id="intro" name="intro" rows={3} className="field py-2" /></div><button className="btn-dark">Add or update</button></form>
    <ul className="text-sm">{rows.map((d) => <li key={d.id} className="py-1">{d.name}</li>)}</ul></div>);
}
