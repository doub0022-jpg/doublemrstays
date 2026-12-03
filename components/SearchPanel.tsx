"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DESTINATIONS } from "@/lib/data";
const TABS = [["stays", "Stays"], ["mobility", "Mobility"], ["cruises", "Cruises"], ["experiences", "Experiences"]] as const;
export default function SearchPanel({ initial = "stays", values = {} }: { initial?: string; values?: Record<string, string | undefined> }) {
  const [cat, setCat] = useState(initial);
  const router = useRouter();
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const p = new URLSearchParams();
    new FormData(e.currentTarget).forEach((v, k) => { if (v) p.set(k, String(v)); });
    router.push(`/${cat}?${p}`);
  }
  return (
    <form onSubmit={submit} className="mx-auto max-w-6xl bg-ivory p-5 shadow-2xl" aria-label="Search all services">
      <div role="tablist" className="mb-4 flex gap-1 border-b border-charcoal/10">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={cat === k} onClick={() => setCat(k)}
            className={`min-h-[44px] px-4 text-sm ${cat === k ? "border-b-2 border-gold text-emerald" : "text-charcoal/60"}`}>{l}</button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div><label className="label" htmlFor="destination">Destination</label>
          <select id="destination" name="destination" defaultValue={values.destination ?? ""} className="field"><option value="">Anywhere</option>{DESTINATIONS.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div><label className="label" htmlFor="guests">Guests</label><input id="guests" name="guests" type="number" min={1} defaultValue={values.guests} className="field" /></div>
        <div><label className="label" htmlFor="budget">Budget per unit (₦)</label><input id="budget" name="budget" type="number" min={0} step={10000} defaultValue={values.budget} className="field" /></div>
        <div><label className="label" htmlFor="type">{cat === "mobility" ? "Vehicle category" : cat === "cruises" ? "Cruise type" : "Type"}</label><input id="type" name="type" defaultValue={values.type} className="field" placeholder="e.g. penthouse" /></div>
        <div className="flex items-end"><button className="btn-dark w-full">Search</button></div>
      </div>
    </form>
  );
}
