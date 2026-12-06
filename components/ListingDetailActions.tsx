"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Props = { id: string; title: string; price: number; unit: string; demo: boolean };
const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

export default function ListingDetailActions({ id, title, price, unit, demo }: Props) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [guests, setGuests] = useState("2");
  const validRange = Boolean(start && end && new Date(end) > new Date(start));
  const dates = start && end ? `${start} to ${end}` : start || "Dates to be agreed";
  const total = useMemo(() => {
    if (!validRange) return price;
    const days = Math.max(1, Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / 86400000));
    if (unit === "night" || unit === "day") return price * days;
    if (unit === "person") return price * Math.max(1, Number(guests) || 1);
    return price;
  }, [start, end, price, unit, guests, validRange]);
  const message = encodeURIComponent(`Hello DOUBLEMRSTAYS, I’m enquiring about ${title}. Preferred dates: ${dates}. Guests / passengers: ${guests}. Please confirm availability and the full price.`);
  const checkout = `/checkout?listingId=${encodeURIComponent(id)}&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}&guests=${encodeURIComponent(guests)}`;

  return <>
    <aside className="hidden rounded-3xl border border-dune bg-white p-6 shadow-e3 lg:block">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate">Starting from</p>
      <p className="mt-2 font-display text-4xl">{money(price)} <span className="font-sans text-sm text-slate">/ {unit}</span></p>
      <div className="mt-6 grid gap-3">
        <label className="text-xs font-semibold text-slate">Start date<input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="field mt-1" /></label>
        <label className="text-xs font-semibold text-slate">End date<input type="date" value={end} min={start || undefined} onChange={(e) => setEnd(e.target.value)} className="field mt-1" /></label>
        <label className="text-xs font-semibold text-slate">Guests / passengers<input type="number" min="1" max="99" value={guests} onChange={(e) => setGuests(e.target.value)} className="field mt-1" /></label>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-dune pt-4"><span className="text-sm text-slate">Estimated total</span><strong>{money(total)}</strong></div>
      {start && end && !validRange && <p className="mt-2 text-xs text-error">Choose an end date after the start date.</p>}
      {demo && <p className="mt-3 text-xs leading-5 text-sunset-deep">Demo content — this sample price is not an offer and cannot be booked.</p>}
      <Link href={checkout} className="btn btn-gold mt-5 w-full">Reserve</Link>
      <a href={`https://wa.me/2348023763551?text=${message}`} target="_blank" rel="noreferrer" className="mt-3 flex min-h-11 items-center justify-center rounded-full border border-dune text-sm font-semibold text-lagoon hover:bg-sand">Speak to concierge on WhatsApp</a>
      <p className="mt-4 text-center text-xs text-slate">Your request is subject to availability confirmation.</p>
    </aside>
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-dune bg-pearl/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0 flex-1"><p className="truncate text-[10px] uppercase tracking-wider text-slate">Estimated total</p><p className="truncate font-semibold">{money(total)} <span className="text-xs font-normal text-slate">/ {unit === "night" ? "stay estimate" : unit}</span></p></div>
        <Link href={checkout} className="btn btn-gold min-w-28">Reserve</Link>
        <a aria-label="Enquire on WhatsApp" href={`https://wa.me/2348023763551?text=${message}`} target="_blank" rel="noreferrer" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-dune text-lg text-lagoon">◉</a>
      </div>
      {demo && <p className="mx-auto mt-1 max-w-xl text-[10px] text-sunset-deep">Demo price only · not bookable</p>}
    </div>
  </>;
}
