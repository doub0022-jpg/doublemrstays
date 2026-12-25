"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Search, Heart, Star, MapPin, BedDouble, Bath, Users, ArrowRight, Menu, UserRound, CarFront, Ship, House, Waves, Sparkles, ShieldCheck, MessageCircle, ChevronRight, SlidersHorizontal } from "lucide-react";
import { listings } from "@/data/listings";
import { supabase } from "@/lib/supabase";

const categories = [
  { label: "All stays", icon: House, filter: "All" },
  { label: "Apartments", icon: House, filter: "Apartment" },
  { label: "Shortlets", icon: BedDouble, filter: "Shortlet" },
  { label: "Luxury", icon: Sparkles, filter: "Villa" },
  { label: "Beachfront", icon: Waves, filter: "Beachfront" },
  { label: "Cars", icon: CarFront, filter: "Car" },
  { label: "Boat cruises", icon: Ship, filter: "Cruise" },
  { label: "Detty December", icon: Sparkles, filter: "Detty" }
];

const money = (value: number) => "₦" + value.toLocaleString("en-NG");
type LiveListing = { id: string; title: string; listing_type: string; area: string | null; city: string; price_amount: number | null; currency: string; price_unit: string | null; bedrooms: number | null; bathrooms: number | null; max_guests: number | null; listing_media: { storage_path: string; sort_order: number }[] };

export default function HomePage() {
  const [category, setCategory] = useState("All");
  const [searchMode, setSearchMode] = useState<"Apartment" | "Car" | "Cruise">("Apartment");
  const [where, setWhere] = useState("");
  const [guests, setGuests] = useState("2 guests");
  const [saved, setSaved] = useState<number[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [notice, setNotice] = useState("");
  const [backendStatus, setBackendStatus] = useState<"checking" | "connected" | "unavailable">("checking");
  const [liveInventoryCount, setLiveInventoryCount] = useState<number | null>(null);
  const [liveListings, setLiveListings] = useState<LiveListing[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapSectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => { try { setSaved(JSON.parse(localStorage.getItem("hanny-saved") || "[]")); } catch { setSaved([]); } }, []);
  useEffect(() => {
    let active = true;
    const checkBackend = async () => {
      if (!supabase) { if (active) setBackendStatus("unavailable"); return; }
      const { data, count, error } = await supabase
        .from("listings")
        .select("id,title,listing_type,area,city,price_amount,currency,price_unit,bedrooms,bathrooms,max_guests,listing_media(storage_path,sort_order)", { count: "exact" })
        .eq("status", "published")
        .eq("is_sample", false)
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) { setBackendStatus("unavailable"); return; }
      setLiveInventoryCount(count ?? 0);
      setLiveListings((data || []) as LiveListing[]);
      setBackendStatus("connected");
    };
    void checkBackend();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const section = mapSectionRef.current;
    if (!section || mapLoaded || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setMapLoaded(true);
        observer.disconnect();
      }
    }, { rootMargin: "160px 0px" });
    observer.observe(section);
    return () => observer.disconnect();
  }, [mapLoaded]);

  const visible = useMemo(() => listings.filter(item => {
    const categoryMatch = category === "All" || category === "Beachfront" ? (category === "All" ? true : /beach|elegushi|oniru/i.test(item.area + item.title)) : category === "Detty" ? /Victoria|Lekki|Ikoyi/i.test(item.area) : item.type === category;
    const placeMatch = !where.trim() || (item.area + " " + item.title).toLowerCase().includes(where.toLowerCase()) || (where.toLowerCase().includes("vi") && /victoria/i.test(item.area)) || (where.toLowerCase().includes("leki") && /lekki/i.test(item.area));
    return categoryMatch && placeMatch;
  }), [category, where]);

  const liveVisible = liveListings.filter(item => {
    const categoryMatch = category === "All" || (category === "Car" ? item.listing_type === "car" : category === "Cruise" ? item.listing_type === "cruise" : category === "Detty" ? /lagos|victoria|lekki|ikoyi/i.test(item.city + " " + (item.area || "")) : category === "Beachfront" ? /beach|oniru|elegushi/i.test((item.area || "") + item.title) : ["stay", "hotel", "property", "experience", "service"].includes(item.listing_type));
    const placeMatch = !where.trim() || (item.area + " " + item.city + " " + item.title).toLowerCase().includes(where.toLowerCase());
    return categoryMatch && placeMatch;
  });
  const toggleSaved = (id: number) => setSaved(current => { const next = current.includes(id) ? current.filter(value => value !== id) : [...current, id]; localStorage.setItem("hanny-saved", JSON.stringify(next)); return next; });
  const search = () => { const route = searchMode === "Car" ? "/cars" : searchMode === "Cruise" ? "/cruises" : "/explore"; window.location.href = route + "?q=" + encodeURIComponent(where.trim()); };

  return (
    <main>
      <header className="header">
        <div className="container flex h-[76px] items-center justify-between gap-5">
          <a href="#" aria-label="hannytherealtor home" className="shrink-0"><img src="/logo.svg" alt="hannytherealtor" width="204" height="55" /></a>
          <nav className="hidden items-center gap-7 text-[13px] font-semibold md:flex" aria-label="Main navigation">
            <a href="/explore" className="hover:text-[#0F8B8D]">Find a stay</a><a href="/cars" className="hover:text-[#0F8B8D]">Cars</a><a href="/cruises" className="hover:text-[#0F8B8D]">Boat cruises</a><a href="/experiences" className="hover:text-[#0F8B8D]">Experiences</a><a href="/concerts" className="hover:text-[#6C3FD1]">Concerts & Events</a><a href="/real-estate" className="hover:text-[#0F8B8D]">Real estate</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex"><a href="/host" className="text-[13px] font-semibold">List your property</a><a href="/login" aria-label="Sign in" className="flex items-center gap-2 rounded-full border border-[#e5edef] px-3 py-2 text-sm"><Menu size={17}/><UserRound size={19}/></a></div>
          <button className="grid h-10 w-10 place-items-center rounded-full border border-[#e5edef] md:hidden" aria-label="Open menu" onClick={() => setNotice("Explore the sections below using the bottom navigation.")}><Menu size={19}/></button>
        </div>
      </header>

      <div className="container">
        <div className="my-5 flex items-center justify-between rounded-xl bg-[#6C3FD1] px-4 py-3 text-white">
          <div className="flex items-center gap-3"><Sparkles size={18}/><p className="text-xs font-semibold sm:text-sm">DETTY DECEMBER · Stay close to the music. Discover Lagos.</p></div>
          <a href="/detty-december" className="flex shrink-0 items-center gap-1 text-xs font-bold">Explore <ArrowRight size={14}/></a>
        </div>

        <section className="hero" aria-labelledby="hero-heading">
          <Image src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&fm=webp&w=1600&q=74" alt="" fill priority quality={74} sizes="100vw" className="hero-image" />
          <div className="hero-inner">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 px-3 py-2 text-[11px] font-bold tracking-wide"><MapPin size={13}/> LAGOS, NIGERIA</span>
            <h1 id="hero-heading">Your Lagos.<br/>Your stay. Your way.</h1>
            <p>From a cosy shortlet to a private boat cruise, find the right space and experiences for the moments that matter.</p>
            <a href="/explore" className="cta mt-5">Explore places <ArrowRight size={16}/></a>
          </div>
        </section>

        <section className="relative z-10 mx-auto -mt-7 max-w-[940px] px-0 sm:-mt-8" aria-label="Search stays">
          <div className="search-tabs" role="tablist" aria-label="Search category">
            <button type="button" role="tab" aria-selected={searchMode === "Apartment"} onClick={() => setSearchMode("Apartment")}><House size={15}/> Apartments</button>
            <button type="button" role="tab" aria-selected={searchMode === "Car"} onClick={() => setSearchMode("Car")}><CarFront size={15}/> Cars</button>
            <button type="button" role="tab" aria-selected={searchMode === "Cruise"} onClick={() => setSearchMode("Cruise")}><Ship size={15}/> Boat Cruises</button>
          </div>
          <div className="search-shell">
            <div className="search-part"><label htmlFor="where">WHERE</label><input id="where" value={where} onChange={e => setWhere(e.target.value)} placeholder="Lekki, Ikoyi, Victoria Island..." list="lagos-areas"/><datalist id="lagos-areas"><option value="Victoria Island"/><option value="Ikoyi"/><option value="Lekki Phase 1"/><option value="Ajah"/><option value="Oniru"/><option value="Ikeja GRA"/><option value="Yaba"/></datalist></div>
            <div className="search-part"><label htmlFor="dates">DATES</label><input id="dates" placeholder="Add your dates" onFocus={e => e.currentTarget.type = "date"} /></div>
            <div className="search-part"><label htmlFor="guests">GUESTS</label><select id="guests" value={guests} onChange={e => setGuests(e.target.value)} className="w-full bg-transparent text-[13px] outline-none"><option>2 guests</option><option>1 guest</option><option>3 guests</option><option>4 guests</option><option>5+ guests</option></select></div>
            <button className="search-button" onClick={search} aria-label="Search listings"><Search size={20}/><span className="sr-only">Search</span></button>
          </div>
        </section>

        <section className="mt-9" aria-label="Browse categories">
          <div className="flex gap-2 overflow-x-auto pb-2">{categories.map(({label, icon: Icon, filter}) => <button key={label} onClick={() => {setCategory(filter); document.getElementById("stays")?.scrollIntoView({behavior:"smooth"});}} className={`category ${category === filter ? "active" : ""}`}><span className="category-icon"><Icon size={20}/></span><span className="whitespace-nowrap">{label}</span></button>)}</div>
        </section>

        <section id="stays" className="scroll-mt-28 py-9">
          <div className="mb-5 flex items-end justify-between gap-4"><div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-[#0F8B8D]">Made for your next move</p><h2 className="section-title">Places guests are loving</h2><p className="muted mt-2 text-sm">Thoughtfully selected spaces across Lagos.</p></div><button onClick={() => setShowAll(!showAll)} className="hidden items-center gap-1 text-sm font-bold text-[#0F8B8D] sm:flex">{showAll ? "Show less" : "Explore all"} <ArrowRight size={15}/></button></div>
          {notice && <div role="status" className="mb-4 rounded-xl border border-[#b8dddd] bg-[#F4F8F9] px-4 py-3 text-sm text-[#2E3A59]">{notice}</div>}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-[#778399]">{liveVisible.length + visible.length} options · {liveVisible.length} published listings and {visible.length} demo examples</p><p className="mt-1 text-[10px] text-[#778399]" role="status">{backendStatus === "checking" ? "Checking live inventory connection…" : backendStatus === "connected" ? (liveInventoryCount ? liveInventoryCount + " published live listings" : "Database connected · no published live listings yet") : "Live inventory connection unavailable · showing clearly labelled sample listings"}</p></div><button className="pill flex items-center gap-2" onClick={() => setNotice("Advanced filters, map view and date availability arrive in Stage 2.")}><SlidersHorizontal size={14}/> Filters</button></div>
          {liveVisible.length > 0 && <div className="mb-8"><p className="mb-4 text-xs font-bold uppercase tracking-[.14em] text-[#0F8B8D]">Available from our hosts</p><div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">{liveVisible.map(item => { const firstPhoto = [...(item.listing_media || [])].sort((a,b) => a.sort_order-b.sort_order)[0]; const photoUrl = firstPhoto && supabase ? supabase.storage.from("hanny-listings").getPublicUrl(firstPhoto.storage_path).data.publicUrl : null; const currency = item.currency === "NGN" ? "₦" : item.currency === "USD" ? "$" : item.currency === "ZAR" ? "R" : item.currency + " "; return <article className="listing-card" key={item.id}><div className="listing-image">{photoUrl ? <Image src={photoUrl} alt={item.title} fill sizes="(max-width: 760px) 48vw, (max-width: 1200px) 31vw, 23vw" quality={70} className="object-cover" /> : <div className="grid h-full min-h-[180px] place-items-center bg-[#F4F8F9] text-xs text-[#778399]">Photo coming soon</div>}<span className="tag">Published</span></div><div className="mt-3"><h3 className="text-[13px] font-bold">{item.area || item.city}</h3><p className="mt-1 line-clamp-2 text-xs text-[#778399]">{item.title}</p><p className="mt-2 flex items-center gap-1 text-[11px] text-[#778399]"><BedDouble size={13}/>{item.bedrooms ?? "—"} · <Bath size={13}/>{item.bathrooms ?? "—"} · <Users size={13}/>{item.max_guests ?? "—"}</p><p className="mt-2 text-sm"><strong>{item.price_amount === null ? "Contact for price" : currency + item.price_amount.toLocaleString("en-NG")}</strong><span className="text-xs text-[#778399]">{item.price_amount !== null ? " / " + (item.price_unit || "stay") : ""}</span></p><p className="mt-2 text-[10px] text-[#778399]">Listing details supplied by host</p></div></article>;})}</div></div>}
          {visible.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">{(showAll ? visible : visible.slice(0,8)).map(item => <article className="listing-card" key={item.id}>
            <div className="listing-image"><Image src={"https://images.unsplash.com/" + item.image + "?auto=format&fit=crop&fm=webp&w=900&q=72"} alt={item.title} fill sizes="(max-width: 760px) 48vw, (max-width: 1200px) 31vw, 23vw" quality={72} className="object-cover" />{item.tag && <span className="tag">{item.tag}</span>}<button className="heart" onClick={() => toggleSaved(item.id)} aria-label={saved.includes(item.id) ? "Remove from wishlist" : "Save to wishlist"}><Heart size={19} fill={saved.includes(item.id) ? "currentColor" : "none"}/></button></div>
            <div className="mt-3 flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-[13px] font-bold">{item.area}</h3><p className="mt-1 truncate text-xs text-[#778399]">{item.title}</p><p className="mt-2 flex items-center gap-1 text-[11px] text-[#778399]"><BedDouble size={13}/>{item.beds || "—"} · <Bath size={13}/>{item.baths || "—"} · <Users size={13}/>{item.guests}</p></div><span className="text-[10px] font-semibold text-[#778399]">Sample</span></div>
            <p className="mt-2 text-sm"><strong>{money(item.price)}</strong><span className="text-xs text-[#778399]"> / {item.type === "Car" ? "day" : item.type === "Cruise" ? "charter" : "night"}</span></p>
            <p className="mt-2 text-[10px] text-[#778399]">Demo listing · Not verified</p>
          </article>)}</div> : <div className="rounded-2xl bg-[#F4F8F9] p-10 text-center"><p className="font-semibold">No exact matches yet</p><p className="muted mt-2 text-sm">Try another Lagos neighbourhood.</p><button className="cta mt-4" onClick={() => {setWhere("");setCategory("All");}}>Clear search</button></div>}
          <button onClick={() => setShowAll(!showAll)} className="cta secondary mt-7 w-full sm:hidden">{showAll ? "Show fewer places" : "See more places"} <ChevronRight size={16}/></button>
        </section>

        <section id="detty" className="my-8 grid overflow-hidden rounded-[24px] bg-[#F4F8F9] md:grid-cols-2">
          <div className="flex flex-col justify-center p-7 sm:p-10"><span className="mb-3 text-xs font-bold uppercase tracking-[.16em] text-[#6C3FD1]">The Lagos season</span><h2 className="section-title text-3xl">Stay close to the music.</h2><p className="muted mt-3 max-w-md text-sm leading-6">Find a base near the venues, plan your rides and make room for the best of the city. Sample seasonal content — editable in admin.</p><a href="/detty-december" className="cta mt-5 w-fit">Plan your December <ArrowRight size={16}/></a></div>
          <div className="detty-image"><Image src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&fm=webp&w=1000&q=72" alt="Lagos live music event atmosphere" fill sizes="(max-width: 760px) 100vw, 50vw" quality={72} loading="lazy" /></div>
        </section>

        <section id="concert-stays" ref={mapSectionRef} className="my-10 scroll-mt-28">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-[#6C3FD1]">Plan around the night</p><h2 className="section-title">Stay near the concert.</h2><p className="muted mt-2 max-w-xl text-sm">Explore accommodation around Lagos event venues. Dates and availability must be confirmed with the host.</p></div>
            <a href="/concerts" className="text-sm font-bold text-[#6C3FD1]">Explore events <ArrowRight size={15} className="inline"/></a>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
            <div className="overflow-hidden rounded-[26px] border border-white/70 bg-white/60 p-2 shadow-xl">
              {mapLoaded ? <iframe title="Google Map centred on Eko Convention Centre, Victoria Island, Lagos" src="https://www.google.com/maps?q=Eko+Convention+Centre,+Victoria+Island,+Lagos&output=embed" width="100%" height="340" loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={{border:0,borderRadius:"20px"}} allowFullScreen /> : <div className="grid min-h-[340px] place-items-center rounded-[20px] bg-[#F4F8F9] p-6 text-center"><div><MapPin size={25} className="mx-auto text-[#0F8B8D]"/><p className="mt-3 font-semibold">Explore the concert area</p><p className="muted mt-1 text-xs">The map loads when you reach this section.</p><button type="button" className="cta mt-4" onClick={() => setMapLoaded(true)}>Load Google Map</button></div></div>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {["Eko Convention Centre|Victoria Island","Landmark Event Centre|Oniru","Muri Okunola Park|Victoria Island"].map((item) => { const [venue,area] = item.split("|"); return <article key={venue} className="panel flex flex-col justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#6C3FD1]">Lagos venue</p><h3 className="mt-2 font-bold">{venue}</h3><p className="muted mt-1 text-xs">{area}, Lagos</p></div><div className="flex flex-wrap gap-3"><a href={"/explore?q="+encodeURIComponent(area)} className="text-xs font-bold text-[#0F8B8D]">Find a stay <ArrowRight size={13} className="inline"/></a><a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(venue+", Lagos")} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#6C3FD1]">Open map <MapPin size={13} className="inline"/></a></div></article>; })}
            </div>
          </div>
          <p className="muted mt-3 text-[11px]">Google Maps preview. Live distance, traffic-aware travel times and date-specific booking availability are not connected yet.</p>
        </section>

        <section id="mobility" className="py-10"><div className="mb-5"><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-[#0F8B8D]">Move around Lagos</p><h2 className="section-title">More than just a place to stay</h2></div><div className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl bg-[#F4F8F9] p-6"><div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-white text-[#0F8B8D]"><CarFront/></div><h3 className="font-bold">A ride that fits your plans</h3><p className="muted mt-2 text-sm leading-6">From everyday comfort to executive chauffeur-driven rides.</p><a href="/cars" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#0F8B8D]">Explore cars <ArrowRight size={15}/></a></div><div className="rounded-2xl bg-[#F4F8F9] p-6"><div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-white text-[#0F8B8D]"><Ship/></div><h3 className="font-bold">Take it to the water</h3><p className="muted mt-2 text-sm leading-6">Private charters and memorable Lagos lagoon experiences.</p><a href="/cruises" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#0F8B8D]">Explore cruises <ArrowRight size={15}/></a></div></div></section>

        <section id="experiences" className="my-8 rounded-[24px] bg-[#0F8B8D] p-7 text-white sm:p-10"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-white/75">Local knowledge, thoughtful service</p><h2 className="mt-2 text-2xl font-bold">Make more of your time in Lagos.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/85">Airport pickup, private chefs, city tours, housekeeping and a concierge to help make the details easier.</p></div><a href="/concierge" className="cta shrink-0 bg-white text-[#0F8B8D]">Meet your concierge <MessageCircle size={16}/></a></div></section>

        <section id="realtor" className="my-12 flex flex-col items-start justify-between gap-5 border-y border-[#e8eef0] py-8 sm:flex-row sm:items-center"><div><h2 className="section-title text-2xl">A property to rent or call your own?</h2><p className="muted mt-2 text-sm">Explore long-lets, homes for sale and professional realtor support.</p></div><a href="/real-estate" className="cta">Explore real estate <ArrowRight size={16}/></a></section>

        <section className="mb-14 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl bg-[#F4F8F9] p-5"><ShieldCheck className="text-[#0F8B8D]"/><h3 className="mt-3 text-sm font-bold">Book with clarity</h3><p className="muted mt-2 text-xs leading-5">Clear pricing and transparent listing details. Verification is not yet live.</p></div><div className="rounded-2xl bg-[#F4F8F9] p-5"><MessageCircle className="text-[#0F8B8D]"/><h3 className="mt-3 text-sm font-bold">Local support</h3><p className="muted mt-2 text-xs leading-5">A Lagos-first experience with helpful local guidance.</p></div><div className="rounded-2xl bg-[#F4F8F9] p-5"><Heart className="text-[#EF5B3C]"/><h3 className="mt-3 text-sm font-bold">Keep your favourites</h3><p className="muted mt-2 text-xs leading-5">Save places while you explore. Sign-in sync arrives in a later stage.</p></div></section>
      </div>

      <footer className="footer"><div className="container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4"><div><img src="/logo.svg" alt="hannytherealtor" width="190" height="52"/><p className="muted mt-3 max-w-xs text-xs leading-6">Find your place in Lagos. Shortlets, real estate, mobility and experiences — thoughtfully brought together.</p></div><div><h3 className="text-sm font-bold">Explore</h3><div className="muted mt-4 grid gap-3 text-xs"><a href="/explore">Stays & apartments</a><a href="/cars">Cars</a><a href="/cruises">Boat cruises</a><a href="/concerts">Concerts & Events</a><a href="/real-estate">Long-let & for sale</a></div></div><div><h3 className="text-sm font-bold">Support</h3><div className="muted mt-4 grid gap-3 text-xs"><a href="/help">Help centre</a><a href="/help">Safety information</a><a href="/about">About</a><a href="/contact">Contact us</a></div></div><div><h3 className="text-sm font-bold">Stay in the loop</h3><p className="muted mt-3 text-xs leading-5">Updates on new places and local experiences.</p><div className="mt-3 flex gap-2"><input aria-label="Email address" placeholder="Your email" className="min-w-0 flex-1 rounded-full border border-[#dce6e8] bg-white px-4 py-3 text-xs"/><button className="cta px-4 py-2" onClick={() => setNotice("Newsletter signup will be activated with the messaging backend.")}>Join</button></div></div></div><div className="border-t border-[#e1e9eb] py-4 text-center text-[11px] text-[#778399]">© {new Date().getFullYear()} hannytherealtor. Demo inventory and prices are illustrative, not live offers.</div></footer>
      <nav className="mobile-nav" aria-label="Mobile navigation"><a href="/explore"><House size={19}/>Explore</a><a href="/explore"><Search size={19}/>Search</a><a href="/wishlist"><Heart size={19}/>Saved ({saved.length})</a><a href="/login"><UserRound size={19}/>Profile</a></nav>
    </main>
  );
}