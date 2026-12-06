"use client";

import { useMemo, useState } from "react";
import type { DateBlock } from "@/lib/listing-detail";

export default function AvailabilityCalendar({ blocks }: { blocks: DateBlock[] }) {
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); });
  const days = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  }, [month]);
  const blocked = (day: number) => {
    const date = new Date(month.getFullYear(), month.getMonth(), day, 12);
    return blocks.some((block) => {
      const start = new Date(block.start); const end = new Date(block.end);
      return date >= new Date(start.getFullYear(), start.getMonth(), start.getDate()) && date < new Date(end.getFullYear(), end.getMonth(), end.getDate());
    });
  };
  const today = new Date();
  return <section className="rounded-3xl border border-dune bg-white p-5 sm:p-6">
    <div className="flex items-center justify-between gap-3">
      <div><p className="eyebrow">PLANNING YOUR STAY</p><h3 className="mt-1 text-2xl">Availability</h3></div>
      <div className="flex items-center gap-2"><button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="h-9 w-9 rounded-full border border-dune">‹</button><button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="h-9 w-9 rounded-full border border-dune">›</button></div>
    </div>
    <p className="mt-5 text-sm font-semibold">{month.toLocaleDateString("en", { month: "long", year: "numeric" })}</p>
    <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
      {["M","T","W","T","F","S","S"].map((day, i) => <span key={i} className="py-2 text-slate">{day}</span>)}
      {days.map((day, i) => {
        const isBlocked = day !== null && blocked(day);
        const isPast = day !== null && new Date(month.getFullYear(), month.getMonth(), day, 23) < today;
        return <span key={i} className={`flex aspect-square items-center justify-center rounded-full ${day === null ? "" : isBlocked ? "bg-slate/15 text-slate line-through" : isPast ? "text-mist" : "text-ink"}`}>{day ?? ""}</span>;
      })}
    </div>
    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-slate/30" />Blocked / booked</span><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full border border-dune" />No block recorded</span></div>
    <p className="mt-4 text-xs leading-5 text-slate">This calendar is indicative only. Availability is confirmed by the concierge before a reservation is accepted.</p>
  </section>;
}
