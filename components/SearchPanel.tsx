"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DESTINATIONS } from "@/lib/data";

const TABS = [
  ["stays", "Stays"],
  ["mobility", "Mobility"],
  ["cruises", "Cruises"],
  ["experiences", "Experiences"],
] as const;

export default function SearchPanel({
  initial = "stays",
  values = {},
}: {
  initial?: string;
  values?: Record<string, string | undefined>;
}) {
  const [cat, setCat] = useState(initial);
  const router = useRouter();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    new FormData(e.currentTarget).forEach((value, key) => {
      if (value) params.set(key, String(value));
    });
    router.push(`/${cat}?${params.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto w-full max-w-6xl bg-ivory p-4 shadow-2xl sm:p-5"
      aria-label="Search all services"
    >
      <div
        role="group"
        aria-label="Choose a service"
        className="mb-4 flex flex-nowrap gap-1 overflow-x-auto border-b border-charcoal/10"
      >
        {TABS.map(([key, label]) => {
          const selected = cat === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={selected}
              onClick={() => setCat(key)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap px-3 text-sm transition-colors sm:px-4 ${
                selected
                  ? "border-b-2 border-gold text-emerald"
                  : "text-charcoal/60 hover:text-emerald"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <div className="min-w-0">
          <label className="label" htmlFor="destination">Destination</label>
          <select
            id="destination"
            name="destination"
            defaultValue={values.destination ?? ""}
            className="field"
          >
            <option value="">Anywhere</option>
            {DESTINATIONS.map((destination) => (
              <option key={destination} value={destination}>{destination}</option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label className="label" htmlFor="guests">Guests</label>
          <input
            id="guests"
            name="guests"
            type="number"
            min={1}
            inputMode="numeric"
            defaultValue={values.guests}
            className="field"
          />
        </div>

        <div className="min-w-0">
          <label className="label" htmlFor="budget">Budget per unit (₦)</label>
          <input
            id="budget"
            name="budget"
            type="number"
            min={0}
            step={10000}
            inputMode="numeric"
            defaultValue={values.budget}
            className="field"
          />
        </div>

        <div className="min-w-0">
          <label className="label" htmlFor="type">
            {cat === "mobility" ? "Vehicle category" : cat === "cruises" ? "Cruise type" : "Type"}
          </label>
          <input
            id="type"
            name="type"
            defaultValue={values.type}
            className="field"
            placeholder="e.g. penthouse"
          />
        </div>

        <div className="flex min-w-0 items-end sm:col-span-2 xl:col-span-1">
          <button type="submit" className="btn-dark w-full">Search</button>
        </div>
      </div>
    </form>
  );
}
