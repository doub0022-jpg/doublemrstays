import Link from "next/link";
import type { ReactNode } from "react";
import type { ListingDetails } from "@/lib/listing-detail";
import ListingGallery from "@/components/ListingGallery";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import ListingDetailActions from "@/components/ListingDetailActions";
import ListingCard from "@/components/ListingCard";
import WishlistButton from "@/components/WishlistButton";

const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
const stringValue = (value: unknown) => typeof value === "string" || typeof value === "number" ? String(value) : "";
const arrayValue = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
const objectValue = (value: unknown) => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const displayValue = (value: unknown) => Array.isArray(value) ? value.map(stringValue).filter(Boolean).join(", ") : stringValue(value);

const stayGroups: [string, string][] = [
  ["Bedrooms", "bedrooms"], ["Bathrooms", "bathrooms"], ["Property type", "propertyType"],
  ["Check-in", "checkIn"], ["Check-out", "checkOut"], ["Sleeping arrangements", "sleepingArrangements"],
];
const carGroups: [string, string][] = [
  ["Seats", "seats"], ["Transmission", "transmission"], ["Chauffeur option", "chauffeur"],
  ["Pickup and drop-off", "pickupDropoff"], ["Mileage allowance", "mileage"], ["Fuel policy", "fuelPolicy"],
  ["Security deposit", "deposit"], ["Licence rules", "licenceRules"],
];
const yachtGroups: [string, string][] = [
  ["Passenger capacity", "capacity"], ["Duration packages", "durationPackages"], ["Departure marina", "marina"],
  ["Crew", "crew"], ["Catering", "catering"], ["Weather policy", "weatherPolicy"], ["Safety information", "safetyInformation"],
];
const experienceGroups: [string, string][] = [
  ["Available time slots", "timeSlots"], ["Duration", "duration"], ["What's included", "included"],
];

function FactIcon({ kind }: { kind: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<string, ReactNode> = {
    bed: <><path d="M3 18V7m0 7h18v4M3 11h18v7M7 11V8a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-7.5a4 4 0 0 1 0 7.8M20 15a4 4 0 0 1 2 3.5V21" /></>,
    type: <><path d="M4 20V9l8-6 8 6v11M8 20v-6h8v6M2 20h20" /></>,
    price: <><path d="M12 2v20m5-15c0-1.1-1.8-2-4-2s-4 .9-4 2 1.8 2 4 2 4 .9 4 2-1.8 2-4 2-4-.9-4-2" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-sunset-deep" {...common}>{paths[kind] ?? paths.type}</svg>;
}

export default function ListingDetailView({ data, category }: { data: ListingDetails; category: string }) {
  const { listing: l, details, houseRules, policies, dateBlocks, reviewCount, similar } = data;
  const rawPower = arrayValue(details.powerConnectivity);
  const power = [...new Set([...l.features.filter((item) => /power|electric|generator|solar|inverter|starlink|wi-?fi|internet/i.test(item)), ...rawPower])];
  const amenities = l.features.filter((item) => !power.includes(item));
  const amenityGroups = objectValue(details.amenityGroups);
  const detailGroups = category === "cars" ? carGroups : category === "yachts" ? yachtGroups : category === "experiences" ? experienceGroups : stayGroups;
  const visibleDetails = detailGroups.filter(([, key]) => details[key] !== undefined && details[key] !== null && displayValue(details[key]).trim());
  const policiesList = Object.entries(policies).filter(([, value]) => typeof value === "string" && value.trim());
  const facts: { label: string; icon: string }[] = [
    ...(l.bedrooms ? [{ label: `${l.bedrooms} bedrooms`, icon: "bed" }] : []),
    { label: `Up to ${l.capacity} ${category === "yachts" ? "passengers" : "guests"}`, icon: "users" },
    { label: l.type, icon: "type" },
    { label: `From ${money(l.price)} / ${l.unit}`, icon: "price" },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": category === "stays" ? "Accommodation" : category === "cars" ? "Car" : category === "yachts" ? "BoatTrip" : "Event",
    name: l.title,
    description: l.description,
    address: { "@type": "PostalAddress", addressLocality: l.location },
    ...(l.status === "available" ? { offers: { "@type": "Offer", price: l.price, priceCurrency: "NGN" } } : {}),
  };

  return <main className="min-h-screen bg-pearl pb-28 pt-24 lg:pb-20">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <div className="site-container">
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link href={`/${category}`} className="text-xs font-semibold uppercase tracking-[0.15em] text-slate">← Back to {category}</Link>
        {l.status === "demo" && <span className="rounded-full bg-sand px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-sunset-deep">Demo content</span>}
      </div>
      <ListingGallery title={l.title} images={l.images} />
      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <p className="eyebrow">{l.type} · {l.location}</p>
          <div className="mt-3 flex items-start justify-between gap-4"><h1 className="max-w-4xl font-display text-5xl leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">{l.title}</h1><div className="relative h-11 w-11 shrink-0"><WishlistButton listingId={l.id} title={l.title} /></div></div>
          <p className="mt-4 flex items-center gap-2 text-sm text-slate"><span aria-hidden="true">⌖</span>{l.location}</p>
          <div className="mt-7 grid grid-cols-2 gap-4 border-y border-dune py-5 sm:grid-cols-4">
            {facts.map((fact) => <div key={fact.label} className="flex items-start gap-2"><FactIcon kind={fact.icon} /><span className="text-xs leading-5 text-ink">{fact.label}</span></div>)}
          </div>
          {l.status === "demo" && <p className="mt-6 rounded-2xl border border-dune bg-sand/70 p-4 text-sm leading-6 text-slate">This is clearly labelled demonstration content. The description, sample price and listed features are placeholders, not a verified offer or confirmed availability.</p>}
          <section className="mt-10">
            <p className="eyebrow">THE DETAILS</p><h2 className="mt-2 text-3xl sm:text-4xl">Why it’s special</h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate">{stringValue(details.whySpecial) || l.description}</p>
          </section>

          <section className="mt-10 rounded-3xl border border-dune bg-white p-6 sm:p-7">
            <p className="eyebrow">THE PARTICULARS</p>
            <h2 className="mt-2 text-3xl">{category === "cars" ? "Vehicle information" : category === "yachts" ? "Charter information" : category === "experiences" ? "Experience details" : "At a glance"}</h2>
            {visibleDetails.length ? <dl className="mt-5 grid gap-x-6 sm:grid-cols-2">{visibleDetails.map(([label, key]) => <div key={key} className="border-b border-dune py-3"><dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate">{label}</dt><dd className="mt-1 text-sm leading-6 text-ink">{displayValue(details[key])}</dd></div>)}</dl> : <p className="mt-4 text-sm leading-6 text-slate">Further listing specifications will be added when confirmed by the property or service provider.</p>}
          </section>

          <section className="mt-10">
            <p className="eyebrow">COMFORTS & CONSIDERATIONS</p><h2 className="mt-2 text-3xl sm:text-4xl">Amenities</h2>
            {power.length > 0 && <div className="mt-5 rounded-3xl bg-lagoon p-6 text-pearl sm:p-7"><p className="text-xs font-bold uppercase tracking-[0.18em] text-afterglow">Power & connectivity</p><p className="mt-2 text-sm leading-6 text-white/75">The practical details that keep your stay connected and comfortable.</p><div className="mt-4 flex flex-wrap gap-2">{power.map((item) => <span key={item} className="rounded-full border border-white/20 px-3 py-2 text-sm">{item}</span>)}</div></div>}
            {Object.entries(amenityGroups).filter(([, value]) => Array.isArray(value) && value.length).map(([group, value]) => <div key={group} className="mt-5"><h3 className="text-sm font-semibold capitalize">{group.replace(/([A-Z])/g, " $1")}</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{arrayValue(value).map((item) => <div key={item} className="rounded-2xl border border-dune bg-white px-4 py-3 text-sm">{item}</div>)}</div></div>)}
            {amenities.length > 0 && <div className="mt-4 grid gap-3 sm:grid-cols-2">{amenities.map((item) => <div key={item} className="flex items-center gap-3 rounded-2xl border border-dune bg-white px-4 py-3 text-sm"><span className="text-sunset-deep" aria-hidden="true">✳</span>{item}</div>)}</div>}
            {!power.length && !amenities.length && !Object.keys(amenityGroups).length && <p className="mt-4 text-sm text-slate">Amenities have not yet been supplied for this listing.</p>}
          </section>

          {category === "stays" && <section className="mt-10"><h2 className="text-3xl">House rules</h2>{houseRules.length ? <ul className="mt-4 grid gap-3 sm:grid-cols-2">{houseRules.map((rule) => <li key={rule} className="rounded-xl border border-dune bg-white p-4 text-sm">{rule}</li>)}</ul> : <p className="mt-3 text-sm text-slate">House rules have not yet been supplied for this listing. Please confirm with concierge before reserving.</p>}</section>}

          <section className="mt-10"><h2 className="text-3xl">Location</h2><p className="mt-3 text-sm leading-6 text-slate">{stringValue(details.address) || l.location}</p><p className="mt-2 text-xs text-slate">Exact address and arrival instructions are shared after confirmation.</p></section>
          <div className="mt-10"><AvailabilityCalendar blocks={dateBlocks} /></div>

          <section className="mt-10"><h2 className="text-3xl">Policies</h2>{policiesList.length ? <div className="mt-4 divide-y divide-dune rounded-2xl border border-dune bg-white">{policiesList.map(([name, value]) => <details key={name} className="group p-5"><summary className="cursor-pointer list-none text-sm font-semibold capitalize">{name.replace(/([A-Z])/g, " $1")}<span className="float-right text-sunset-deep transition-transform group-open:rotate-45">＋</span></summary><p className="mt-3 text-sm leading-6 text-slate">{String(value)}</p></details>)}</div> : <p className="mt-3 text-sm text-slate">Cancellation, payment and service policies are to be confirmed with concierge.</p>}</section>

          <section className="mt-10 border-t border-dune pt-8"><h2 className="text-3xl">Guest reviews</h2>{reviewCount ? <p className="mt-3 text-sm text-slate">{reviewCount} approved review{reviewCount === 1 ? "" : "s"} available.</p> : <p className="mt-3 rounded-2xl bg-sand p-5 text-sm text-slate">No reviews yet. Be the first to share your experience after a completed reservation.</p>}</section>
        </div>
        <div className="lg:sticky lg:top-28 lg:h-fit"><ListingDetailActions id={l.id} title={l.title} price={l.price} unit={l.unit} demo={l.status === "demo"} /></div>
      </div>
      {similar.length > 0 && <section className="mt-20 border-t border-dune pt-10"><p className="eyebrow">CONTINUE EXPLORING</p><h2 className="mt-2 text-4xl">Similar listings</h2><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((item) => <ListingCard key={item.id} l={item} />)}</div></section>}
    </div>
  </main>;
}
