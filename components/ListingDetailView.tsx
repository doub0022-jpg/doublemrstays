import Link from "next/link";
import type { ListingDetails } from "@/lib/listing-detail";
import ListingGallery from "@/components/ListingGallery";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import ListingDetailActions from "@/components/ListingDetailActions";
import ListingCard from "@/components/ListingCard";

const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
const stringValue = (value: unknown) => typeof value === "string" || typeof value === "number" ? String(value) : "";
const arrayValue = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
const objectValue = (value: unknown) => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

export default function ListingDetailView({ data, category }: { data: ListingDetails; category: string }) {
  const { listing: l, details, houseRules, policies, dateBlocks, reviewCount, similar } = data;
  const power = l.features.filter((item) => /power|electric|generator|solar|inverter|starlink|wi-?fi|internet/i.test(item));
  const amenities = l.features.filter((item) => !power.includes(item));
  const sections = Object.entries(objectValue(policies)).filter(([, value]) => typeof value === "string" && value.trim());
  const detailGroups: [string, string][] = category === "cars"
    ? [["Seats", "seats"], ["Transmission", "transmission"], ["Chauffeur option", "chauffeur"], ["Pickup and drop-off", "pickupDropoff"], ["Mileage", "mileage"], ["Fuel policy", "fuelPolicy"], ["Security deposit", "deposit"], ["Licence rules", "licenceRules"]]
    : category === "yachts"
    ? [["Capacity", "capacity"], ["Duration packages", "durationPackages"], ["Marina", "marina"], ["Crew", "crew"], ["Catering", "catering"], ["Weather policy", "weatherPolicy"], ["Safety information", "safetyInformation"]]
    : category === "experiences"
    ? [["Time slots", "timeSlots"], ["Duration", "duration"], ["What's included", "included"]]
    : [["Bedrooms", "bedrooms"], ["Bathrooms", "bathrooms"], ["Check-in", "checkIn"], ["Check-out", "checkOut"]];
  const hasDetails = detailGroups.some(([, key]) => Boolean(details[key]) || Array.isArray(details[key]));
  const facts = [
    ...(l.bedrooms ? [[`${l.bedrooms} bedrooms`, "⌂"]] : []),
    [`Up to ${l.capacity} guests`, "♧"],
    [l.type, "◇"],
    [`From ${money(l.price)} / ${l.unit}`, "₦"],
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": category === "stays" ? "Accommodation" : category === "cars" ? "Car" : category === "yachts" ? "BoatTrip" : "Event",
    name: l.title,
    description: l.description,
    address: { "@type": "PostalAddress", addressLocality: l.location },
    offers: { "@type": "Offer", price: l.price, priceCurrency: "NGN", availability: "https://schema.org/LimitedAvailability" },
  };
  return <main className="min-h-screen bg-pearl pb-28 pt-24 lg:pb-20">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <div className="site-container">
      <div className="mb-5 flex items-center justify-between gap-3"><Link href={`/${category}`} className="text-xs font-semibold uppercase tracking-[0.15em] text-slate">← Back to {category}</Link>{l.status === "demo" && <span className="rounded-full bg-sand px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-sunset-deep">Demo content</span>}</div>
      <ListingGallery title={l.title} images={l.images} />
      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <p className="eyebrow">{l.type} · {l.location}</p>
          <h1 className="mt-3 max-w-4xl font-display text-5xl leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">{l.title}</h1>
          <p className="mt-4 flex items-center gap-2 text-sm text-slate"><span aria-hidden="true">⌖</span>{l.location}</p>
          <div className="mt-7 grid grid-cols-2 gap-3 border-y border-dune py-5 sm:grid-cols-4">{facts.map(([label, icon]) => <div key={label} className="flex items-start gap-2"><span className="text-lg text-sunset-deep">{icon}</span><span className="text-xs leading-5 text-ink">{label}</span></div>)}</div>
          {l.status === "demo" && <p className="mt-6 rounded-2xl border border-dune bg-sand/70 p-4 text-sm leading-6 text-slate">This is clearly labelled demonstration content. The description, sample price and listed features are placeholders, not a verified offer or confirmed availability.</p>}
          <section className="mt-10"><p className="eyebrow">THE DETAILS</p><h2 className="mt-2 text-3xl sm:text-4xl">Why it’s special</h2><p className="mt-4 max-w-3xl text-sm leading-7 text-slate">{l.description}</p></section>
          {category !== "stays" && <section className="mt-10 rounded-3xl border border-dune bg-white p-6"><p className="eyebrow">COLLECTION DETAILS</p><h2 className="mt-2 text-3xl">{category === "cars" ? "Vehicle information" : category === "yachts" ? "Charter information" : "Experience details"}</h2><dl className="mt-5 grid gap-4 sm:grid-cols-2">{detailGroups.map(([label, key]) => { const value = details[key]; const text = Array.isArray(value) ? value.filter((v) => typeof v === "string").join(", ") : stringValue(value); return <div key={key} className="border-b border-dune pb-3"><dt className="text-xs uppercase tracking-wider text-slate">{label}</dt><dd className="mt-1 text-sm">{text || "To be confirmed by concierge"}</dd></div>})}</dl></section>}
          <section className="mt-10"><p className="eyebrow">COMFORTS & CONSIDERATIONS</p><h2 className="mt-2 text-3xl sm:text-4xl">Amenities</h2>
            {power.length > 0 && <div className="mt-5 rounded-3xl bg-lagoon p-6 text-pearl"><p className="text-xs font-bold uppercase tracking-[0.18em] text-afterglow">Power & connectivity</p><div className="mt-4 flex flex-wrap gap-2">{power.map((item) => <span key={item} className="rounded-full border border-white/20 px-3 py-2 text-sm">{item}</span>)}</div></div>}
            {amenities.length > 0 ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{amenities.map((item) => <div key={item} className="flex items-center gap-3 rounded-2xl border border-dune bg-white px-4 py-3 text-sm"><span className="text-sunset-deep">✳</span>{item}</div>)}</div> : <p className="mt-4 text-sm text-slate">Additional amenities will be confirmed by concierge.</p>}
          </section>
          {category === "stays" && <section className="mt-10"><h2 className="text-3xl">House rules</h2>{houseRules.length ? <ul className="mt-4 grid gap-3 sm:grid-cols-2">{houseRules.map((rule) => <li key={rule} className="rounded-xl border border-dune bg-white p-4 text-sm">{rule}</li>)}</ul> : <p className="mt-3 text-sm text-slate">House rules have not yet been supplied for this listing. Please confirm with concierge before reserving.</p>}</section>}
          <section className="mt-10"><h2 className="text-3xl">Location</h2><p className="mt-3 text-sm leading-6 text-slate">{stringValue(details.address) || l.location}</p><p className="mt-2 text-xs text-slate">Exact address and arrival instructions are shared after confirmation.</p></section>
          <div className="mt-10"><AvailabilityCalendar blocks={dateBlocks} /></div>
          <section className="mt-10"><h2 className="text-3xl">Policies</h2>{sections.length ? <div className="mt-4 divide-y divide-dune rounded-2xl border border-dune bg-white">{sections.map(([name, value]) => <details key={name} className="group p-5"><summary className="cursor-pointer list-none text-sm font-semibold capitalize">{name.replace(/([A-Z])/g, " $1")}<span className="float-right text-sunset-deep group-open:rotate-45">＋</span></summary><p className="mt-3 text-sm leading-6 text-slate">{String(value)}</p></details>)}</div> : <p className="mt-3 text-sm text-slate">Cancellation, payment and service policies are to be confirmed with concierge.</p>}</section>
          <section className="mt-10 border-t border-dune pt-8"><h2 className="text-3xl">Guest reviews</h2>{reviewCount ? <p className="mt-3 text-sm text-slate">{reviewCount} approved review{reviewCount === 1 ? "" : "s"} available.</p> : <p className="mt-3 rounded-2xl bg-sand p-5 text-sm text-slate">No reviews yet. Be the first to share your experience after a completed stay.</p>}</section>
        </div>
        <div className="lg:sticky lg:top-28 lg:h-fit"><ListingDetailActions id={l.id} title={l.title} price={l.price} unit={l.unit} demo={l.status === "demo"} /></div>
      </div>
      {similar.length > 0 && <section className="mt-20 border-t border-dune pt-10"><p className="eyebrow">CONTINUE EXPLORING</p><h2 className="mt-2 text-4xl">Similar listings</h2><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((item) => <ListingCard key={item.id} l={item} />)}</div></section>}
    </div>
  </main>;
}
