"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Music2, Search, Ticket, Map, List, SlidersHorizontal, ExternalLink, Info } from "lucide-react";

type EventStatus = "confirmed" | "sample";
type EventRecord = {
  id: string;
  title: string;
  artists: string[];
  category: string;
  venue: { name: string; placeId?: string; lat?: number; lng?: number; city: string };
  startTime: string;
  endTime?: string;
  doorsTime?: string;
  ticketUrl?: string;
  image?: string;
  source: string;
  lastVerified?: string;
  status: EventStatus;
};

// Admin-managed event provider is the planned default. No invented artist,
// date or ticket-price records are seeded into this demo.
const events: EventRecord[] = [];

const cities = ["All cities", "Lagos", "Abuja", "Port Harcourt", "Ibadan", "Enugu", "Kano", "Calabar", "Benin City"];
const venues = [
  ["Eko Convention Centre", "Victoria Island", "Lagos"],
  ["Landmark Event Centre", "Oniru", "Lagos"],
  ["Muri Okunola Park", "Victoria Island", "Lagos"],
  ["Tafawa Balewa Square", "Lagos Island", "Lagos"],
  ["Freedom Park", "Lagos Island", "Lagos"],
  ["Afrika Shrine", "Ikeja", "Lagos"],
  ["Elegushi Beach", "Lekki", "Lagos"],
  ["Eagle Square", "Central Area", "Abuja"],
  ["Transcorp Hilton Abuja", "Maitama", "Abuja"],
  ["Yakubu Gowon Stadium", "Elekahia", "Port Harcourt"]
];

export default function ConcertsPage() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All cities");
  const [genre, setGenre] = useState("All genres");
  const [view, setView] = useState<"list" | "map">("list");
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => events.filter(event => {
    const haystack = [event.title, ...event.artists, event.venue.name, event.venue.city].join(" ").toLowerCase();
    return (!query || haystack.includes(query.toLowerCase())) &&
      (city === "All cities" || event.venue.city === city) &&
      (genre === "All genres" || event.category === genre);
  }), [query, city, genre]);

  return (
    <main className="min-h-screen bg-white text-[#2E3A59]">
      <header className="header">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4">
          <Link href="/" aria-label="HANNYTHEREALTOR home"><img src="/logo.svg" width="190" height="50" alt="HANNYTHEREALTOR"/></Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/explore" className="hover:text-[#0F8B8D]">Stays</Link>
            <Link href="/detty-december" className="hover:text-[#6C3FD1]">Detty December</Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <div className="rounded-3xl bg-[#F4F8F9] p-6 sm:p-10">
          <div className="flex items-center gap-2 text-sm font-bold text-[#6C3FD1]"><Music2 size={18}/> LAGOS FIRST · NIGERIA NEXT</div>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">Concerts & Events</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#64718a]">Find events, check organiser details and plan a place to stay nearby. hannytherealtor links to external ticket providers; we do not sell tickets.</p>
        </div>

        <section className="mt-7 rounded-2xl border border-[#e5edef] p-4 sm:p-5" aria-label="Find events">
          <div className="grid gap-3 md:grid-cols-4">
            <label className="md:col-span-2">
              <span className="mb-1 block text-xs font-semibold">Artist, event or venue</span>
              <span className="flex items-center gap-2 rounded-xl border border-[#dce6e8] px-3 py-3"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} className="w-full bg-transparent text-sm outline-none" placeholder="Search artist or venue"/></span>
            </label>
            <label><span className="mb-1 block text-xs font-semibold">City</span><select value={city} onChange={e => setCity(e.target.value)} className="w-full rounded-xl border border-[#dce6e8] bg-white px-3 py-3 text-sm">{cities.map(v => <option key={v}>{v}</option>)}</select></label>
            <label><span className="mb-1 block text-xs font-semibold">Genre</span><select value={genre} onChange={e => setGenre(e.target.value)} className="w-full rounded-xl border border-[#dce6e8] bg-white px-3 py-3 text-sm"><option>All genres</option><option>Afrobeats</option><option>Gospel</option><option>Hip-hop</option><option>Jazz</option><option>Comedy</option><option>Festival</option><option>Other</option></select></label>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label><span className="mb-1 block text-xs font-semibold">From</span><input type="date" className="w-full rounded-xl border border-[#dce6e8] px-3 py-3 text-sm"/></label>
            <label><span className="mb-1 block text-xs font-semibold">To</span><input type="date" className="w-full rounded-xl border border-[#dce6e8] px-3 py-3 text-sm"/></label>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#64718a]"><SlidersHorizontal size={15}/> Price filters will appear when verified ticket data is connected.</div>
            <div className="flex rounded-xl bg-[#F4F8F9] p-1">
              <button onClick={() => setView("list")} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${view === "list" ? "bg-white text-[#0F8B8D] shadow-sm" : "text-[#64718a]"}`}><List size={15}/> List</button>
              <button onClick={() => setView("map")} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${view === "map" ? "bg-white text-[#0F8B8D] shadow-sm" : "text-[#64718a]"}`}><Map size={15}/> Map</button>
            </div>
          </div>
        </section>

        <div className="mt-7 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">{filtered.length} listed events</h2>
          <span className="rounded-full bg-[#F4F8F9] px-3 py-1 text-xs text-[#64718a]">Admin-managed feed planned</span>
        </div>

        {view === "map" ? <div className="mt-4 rounded-2xl border border-[#dce6e8] bg-[#F4F8F9] p-8 text-center">
          <MapPin className="mx-auto text-[#6C3FD1]" size={30}/>
          <h3 className="mt-3 font-bold">Event map integration</h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#64718a]">Google Maps Platform will power event and venue pins when the restricted API key and Map ID are configured. The demo does not display fabricated map pins or coordinates.</p>
          <p className="mt-3 text-xs font-semibold text-[#EF5B3C]">Needs API key · Google Maps JavaScript, Places (New) and Routes APIs</p>
        </div> : filtered.length ? <div className="mt-4 grid gap-4 md:grid-cols-2">{filtered.map(event => <article key={event.id} className="rounded-2xl border border-[#e5edef] p-5"><div className="flex items-center justify-between"><span className="rounded-full bg-[#F4F8F9] px-3 py-1 text-xs">{event.status === "sample" ? "Sample event" : "Confirmed feed"}</span><Ticket size={18} className="text-[#EF5B3C]"/></div><h3 className="mt-4 font-bold">{event.title}</h3><p className="mt-2 text-sm text-[#64718a]">{event.venue.name} · {event.venue.city}</p><p className="mt-2 text-xs text-[#64718a]">{event.startTime}</p><p className="mt-3 text-xs font-semibold text-[#EF5B3C]">Confirm details with the organiser.</p><div className="mt-4 flex flex-wrap gap-3"><Link href={`/concerts/${event.id}`} className="text-sm font-bold text-[#0F8B8D]">Event details</Link>{event.ticketUrl && <a href={event.ticketUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-[#6C3FD1]">Tickets <ExternalLink size={13}/></a>}</div></article>)}</div> : <div className="mt-4 rounded-2xl border border-[#e5edef] p-8 text-center">
          <CalendarDays className="mx-auto text-[#0F8B8D]" size={30}/>
          <h3 className="mt-3 font-bold">No verified events are published yet</h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#64718a]">We have not added invented artist names, dates or ticket prices. The event directory will populate from approved admin entries and authorised event feeds.</p>
        </div>}

        <section className="mt-10">
          <div className="flex items-center gap-2"><MapPin className="text-[#6C3FD1]" size={19}/><h2 className="text-xl font-bold">Venue directory</h2></div>
          <p className="mt-2 text-sm text-[#64718a]">Real venue names for discovery. These are not announcements of upcoming events.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{venues.filter(v => city === "All cities" || v[2] === city).map(([name, area, venueCity]) => <div key={name} className="rounded-2xl bg-[#F4F8F9] p-4"><MapPin size={17} className="text-[#0F8B8D]"/><h3 className="mt-2 font-semibold">{name}</h3><p className="mt-1 text-xs text-[#64718a]">{area} · {venueCity}</p><Link href="/explore" className="mt-3 inline-block text-xs font-bold text-[#0F8B8D]">Find a nearby stay</Link></div>)}</div>
        </section>

        <section className="mt-10 rounded-2xl bg-[#F4F8F9] p-5 sm:p-6">
          <h2 className="font-bold">Suggest an event</h2>
          <p className="mt-2 text-sm text-[#64718a]">Event suggestions will be reviewed before publication. This form is a preview and does not submit data yet.</p>
          <button onClick={() => setNotice("Event submissions are not connected. The admin approval workflow needs backend storage and moderation.")} className="mt-4 rounded-full bg-[#0F8B8D] px-5 py-3 text-sm font-semibold text-white">Suggest an event</button>
          {notice && <p role="status" className="mt-3 text-xs text-[#EF5B3C]">{notice}</p>}
        </section>
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#e5edef] p-4 text-xs leading-5 text-[#64718a]"><Info size={17} className="shrink-0 text-[#0F8B8D]"/>Every event must show “Confirm details with the organiser”. Ticket links, event dates and artist information will only be published from approved, traceable sources.</div>
      </div>
    </main>
  );
}
