import Link from "next/link";
import SearchPanel from "@/components/SearchPanel";
import { getListings } from "@/lib/listings";
import ListingCard from "@/components/ListingCard";

const collections = [
  { number: "01", name: "Private stays", detail: "Residences chosen for comfort, privacy and a sense of place.", href: "/stays", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85" },
  { number: "02", name: "Luxury mobility", detail: "A considered arrival, with self-drive and chauffeur options.", href: "/mobility", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85" },
  { number: "03", name: "Private cruises", detail: "Time on the water, arranged around your occasion.", href: "/cruises", image: "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1000&q=85" },
  { number: "04", name: "Curated experiences", detail: "The thoughtful details that make a good trip memorable.", href: "/experiences", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85" },
];
const destinations = [
  { name: "Lagos", note: "City energy, coastal escapes", image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=900&q=80" },
  { name: "Abuja", note: "Space, calm and occasion", image: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=900&q=80" },
  { name: "Cape Town", note: "Ocean views and open horizons", image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=900&q=80" },
  { name: "Johannesburg", note: "A different side of the city", image: "https://images.unsplash.com/photo-1577948000111-9c970dfe3743?auto=format&fit=crop&w=900&q=80" },
];

export default async function Home() {
  const listings = (await getListings()).filter((l) => l.category === "stays").slice(0, 3);
  return (
    <main>
      <section className="home-hero">
        <div className="home-hero-image" aria-hidden="true" />
        <div className="home-hero-shade" aria-hidden="true" />
        <div className="home-hero-content">
          <p className="eyebrow eyebrow-light">STAYS · MOBILITY · EXPERIENCES</p>
          <h1>Experience Lagos<br /><em>Beyond Ordinary.</em></h1>
          <p className="hero-copy">Exceptional places to stay, considered ways to arrive, and experiences worth making time for.</p>
          <div className="hero-actions">
            <Link href="/stays" className="button button-gold">Explore the collection <span aria-hidden="true">↗</span></Link>
            <Link href="/concierge" className="button button-outline">Speak to concierge</Link>
          </div>
          <p className="hero-footnote">LAGOS · ABUJA · CAPE TOWN · JOHANNESBURG</p>
        </div>
      </section>

      <section className="search-section" aria-label="Find your experience">
        <div className="search-heading"><span className="eyebrow">A GOOD PLACE TO BEGIN</span><p>Where would you like to go?</p></div>
        <SearchPanel />
      </section>

      <section className="section-wrap collection-section">
        <div className="section-intro">
          <div><span className="eyebrow">THE COLLECTION</span><h2>Everything considered.<br /><em>Nothing ordinary.</em></h2></div>
          <p>From the first arrival to the final detail, discover a more thoughtful way to stay, move and experience a destination.</p>
        </div>
        <div className="collection-grid">
          {collections.map((item) => <Link href={item.href} className="collection-card" key={item.number}>
            <div className="collection-image" style={{ backgroundImage: `url("${item.image}")` }} />
            <div className="collection-copy"><span className="eyebrow">{item.number} / THE EXPERIENCE</span><h3>{item.name}</h3><p>{item.detail}</p><span className="text-link">Discover more ↗</span></div>
          </Link>)}
        </div>
      </section>

      <section className="destination-section">
        <div className="section-wrap">
          <div className="section-intro section-intro-light">
            <div><span className="eyebrow eyebrow-light">PLACES WITH A POINT OF VIEW</span><h2>Find your <em>somewhere.</em></h2></div>
            <p>Explore a growing collection across selected cities in Nigeria and South Africa. Every stay and service is subject to confirmation.</p>
          </div>
          <div className="destination-grid">
            {destinations.map((d) => <Link href={`/stays?destination=${encodeURIComponent(d.name)}`} key={d.name} className="destination-card">
              <div className="destination-image" style={{ backgroundImage: `url("${d.image}")` }} />
              <div className="destination-copy"><h3>{d.name}</h3><p>{d.note}</p><span aria-hidden="true">↗</span></div>
            </Link>)}
          </div>
          <Link href="/lagos-edit" className="mt-7 inline-block text-xs tracking-widest text-[#D5BC8C] underline underline-offset-4">EXPLORE THE LAGOS EDIT ↗</Link>
        </div>
      </section>

      <section className="section-wrap featured-section">
        <div className="section-intro"><div><span className="eyebrow">A FIRST LOOK</span><h2>Considered places.<br /><em>Memorable stays.</em></h2></div><Link href="/stays" className="text-link">View all stays ↗</Link></div>
        {!process.env.DATABASE_URL && <p className="demo-note">Demonstration content only. Sample listings and prices are not verified offers.</p>}
        <div className="featured-grid">{listings.length ? listings.map((l) => <ListingCard key={l.id} l={l} />) : <p className="text-sm text-charcoal/65">Our collection is being updated. Contact the concierge team to discuss current options.</p>}</div>
      </section>

      <section className="concierge-band">
        <div className="concierge-inner"><span className="eyebrow eyebrow-light">CONSIDER IT ARRANGED</span><h2>Some things are better<br /><em>left to a good concierge.</em></h2><p>Tell us what you have in mind. We can help bring the right places, people and details together.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/concierge" className="button button-gold">Make an enquiry ↗</Link><Link href="/plan" className="button border border-charcoal/35 text-charcoal hover:bg-charcoal hover:text-ivory">Plan your trip</Link></div></div>
      </section>
    </main>
  );
}
