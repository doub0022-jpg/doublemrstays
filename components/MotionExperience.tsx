"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

const visualImages = {
  penthouse: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=85",
  car: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1100&q=85",
  yacht: "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1100&q=85",
  pool: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=85",
  interior: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85",
};

function ParticleMark() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let raf = 0;
    let width = 0;
    let height = 0;
    let particles: { x: number; y: number; tx: number; ty: number; phase: number }[] = [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width; height = rect.height;
      canvas.width = width * dpr; canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const points: { x: number; y: number }[] = [];
      const sample = document.createElement("canvas");
      sample.width = 260; sample.height = 120;
      const sctx = sample.getContext("2d");
      if (sctx) {
        sctx.fillStyle = "#fff"; sctx.font = "700 84px Georgia"; sctx.textAlign = "center"; sctx.textBaseline = "middle"; sctx.fillText("DM", 130, 62);
        const data = sctx.getImageData(0, 0, sample.width, sample.height).data;
        for (let y = 0; y < sample.height; y += 4) for (let x = 0; x < sample.width; x += 4) if (data[(y * sample.width + x) * 4 + 3] > 120) points.push({ x: x / sample.width, y: y / sample.height });
      }
      const count = Math.min(points.length, width < 600 ? 230 : 420);
      particles = Array.from({ length: count }, (_, i) => {
        const p = points[Math.floor(i * points.length / count)] || { x: .5, y: .5 };
        return { x: Math.random() * width, y: Math.random() * height, tx: width * (.5 + (p.x - .5) * .8), ty: height * (.5 + (p.y - .5) * .8), phase: Math.random() * Math.PI * 2 };
      });
    };
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);
      const morph = reduced ? 1 : (Math.sin(frame * .008) + 1) / 2;
      for (const p of particles) {
        const driftX = Math.sin(frame * .012 + p.phase) * 18;
        const driftY = Math.cos(frame * .01 + p.phase) * 14;
        const tx = p.x + (p.tx + driftX - p.x) * (morph * .075 + .018);
        const ty = p.y + (p.ty + driftY - p.y) * (morph * .075 + .018);
        p.x = tx; p.y = ty;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.15, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,169,110,${.24 + morph * .55})`; ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    const observer = new ResizeObserver(resize); observer.observe(canvas);
    return () => { cancelAnimationFrame(raf); observer.disconnect(); };
  }, []);
  return <canvas ref={canvasRef} aria-hidden="true" className="particle-mark" />;
}

export default function MotionExperience({ children }: { children: ReactNode }) {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); reveal.unobserve(entry.target); }
    }), { threshold: .14 });
    items.forEach((item) => reveal.observe(item));

    const zoom = document.querySelector<HTMLElement>(".walkthrough-visual");
    const rift = document.createElement("div");
    rift.className = "rift-transition";
    rift.setAttribute("aria-hidden", "true");
    document.body.appendChild(rift);
    let navigationTimer: ReturnType<typeof setTimeout> | undefined;
    const navigateWithRift = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      event.stopPropagation();
      if (navigationTimer) clearTimeout(navigationTimer);
      rift.classList.remove("is-active");
      void rift.offsetWidth;
      rift.classList.add("is-active");
      navigationTimer = setTimeout(() => { window.location.href = url.href; }, 560);
    };
    document.addEventListener("click", navigateWithRift, true);
    let ticking = false;
    const updateZoom = () => {
      if (!zoom) return;
      const rect = zoom.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
      zoom.style.setProperty("--walkthrough-scale", String(1.08 + progress * .25));
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { requestAnimationFrame(updateZoom); ticking = true; } };
    window.addEventListener("scroll", onScroll, { passive: true }); updateZoom();
    return () => { reveal.disconnect(); window.removeEventListener("scroll", onScroll); document.removeEventListener("click", navigateWithRift, true); if (navigationTimer) clearTimeout(navigationTimer); rift.remove(); };
  }, []);

  return (
    <>
      <svg className="motion-defs" aria-hidden="true" focusable="false"><filter id="liquid-distortion"><feTurbulence type="fractalNoise" baseFrequency=".012 .025" numOctaves="2" seed="8" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
      <section className="luxury-hero relative isolate flex min-h-[92svh] items-center overflow-hidden px-6 pb-24 pt-36 text-ivory">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="warp-grid" aria-hidden="true" />
        <ParticleMark />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-end gap-12 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <p className="dot-reveal mb-6 text-[10px] uppercase tracking-[.42em] text-gold">Private stays · Luxury mobility · Curated experiences</p>
            <h1 className="hero-title max-w-4xl text-5xl leading-[1.04] sm:text-7xl lg:text-[6.2rem]">The city is yours.<br /><em className="font-normal text-gold">Make it memorable.</em></h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-ivory/80 sm:text-lg">Exceptional residences, premium cars, private cruises and considered experiences for the moments worth doing properly.</p>
            <div className="mt-9 flex flex-wrap gap-3"><Link href="/stays" className="btn-gold">Explore the collection <span aria-hidden="true">↗</span></Link><Link href="/concierge" className="btn-ghost">Request a concierge</Link></div>
          </div>
          <div className="hero-side-note hidden justify-self-end pb-4 lg:block"><span>01 / 04</span><i /> LAGOS · ABUJA · CAPE TOWN · JOHANNESBURG</div>
        </div>
        <div className="hero-bottom-line"><span>DOUBLEMRSTAYS</span><span>STAY WELL. TRAVEL BEAUTIFULLY.</span><span>SCROLL TO DISCOVER ↓</span></div>
      </section>

      <section className="relative z-20 -mt-8 px-5 sm:px-8" data-reveal><div className="mx-auto max-w-6xl"><div className="search-frame"><div className="search-frame-label">Your next experience begins here</div>{children}</div></div></section>

      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
        <div className="section-kicker" data-reveal>THE ART OF ARRIVING</div>
        <div className="mb-12 grid gap-6 md:grid-cols-[1fr_.7fr] md:items-end" data-reveal><h2 className="display-heading">More than a destination.<br /><em>It is the entire experience.</em></h2><p className="max-w-md text-sm leading-7 text-charcoal/65">From the first enquiry to the final detail, we bring the pieces together—so you can simply arrive and enjoy.</p></div>
        <div className="service-collage" data-reveal>
          <Link href="/stays" className="collage-card collage-stay" style={{ backgroundImage: `url(${visualImages.penthouse})` }}><span>01 / STAYS</span><strong>Space to<br />unwind.</strong><b>Explore stays ↗</b></Link>
          <Link href="/cars" className="collage-card collage-car" style={{ backgroundImage: `url(${visualImages.car})` }}><span>02 / MOBILITY</span><strong>Move with<br />presence.</strong><b>Discover mobility ↗</b></Link>
          <Link href="/yachts" className="collage-card collage-yacht" style={{ backgroundImage: `url(${visualImages.yacht})` }}><span>03 / PRIVATE CRUISES</span><strong>Take the<br />scenic route.</strong><b>Explore cruises ↗</b></Link>
        </div>
      </section>

      <section className="walkthrough-section">
        <div className="mx-auto max-w-7xl px-6 pb-12 pt-20"><div className="section-kicker" data-reveal>STEP INSIDE</div><h2 className="display-heading max-w-3xl" data-reveal>A closer look at<br /><em>the finer details.</em></h2></div>
        <div className="walkthrough-visual" style={{ backgroundImage: `url(${visualImages.interior})` }}><div className="walkthrough-overlay"><span>THE DOUBLEMRSTAYS WALKTHROUGH</span><strong>Considered spaces.<br />Unforgettable stays.</strong><Link href="/stays">Discover the collection ↗</Link></div><div className="walkthrough-frame" /></div>
        <p className="mx-auto max-w-7xl px-6 py-5 text-[10px] uppercase tracking-[.28em] text-charcoal/50">A cinematic walkthrough · Scroll-responsive zoom</p>
      </section>

      <section className="record-section overflow-hidden bg-emerald-deep py-24 text-ivory sm:py-32">
        <div className="mx-auto max-w-7xl px-6"><div className="section-kicker text-gold" data-reveal>THE CITY, CURATED</div><div className="grid gap-12 lg:grid-cols-[.7fr_1.3fr] lg:items-center"><div data-reveal><h2 className="display-heading text-ivory">Your kind<br />of <em>December.</em></h2><p className="mt-6 max-w-sm text-sm leading-7 text-ivory/65">Rooftop evenings, private boat days, standout stays and the right ride. Tell us the occasion; we will help shape the details.</p><Link href="/concierge" className="btn-gold mt-8">Plan your experience ↗</Link></div>
          <div className="record-wall" data-reveal><div className="record-card record-one" style={{ backgroundImage: `url(${visualImages.pool})` }}><span>01 — PRIVATE STAYS</span></div><div className="record-card record-two" style={{ backgroundImage: `url(${visualImages.yacht})` }}><span>02 — ON THE WATER</span></div><div className="record-card record-three" style={{ backgroundImage: `url(${visualImages.car})` }}><span>03 — ARRIVE IN STYLE</span></div><div className="record-caption">THE GOOD LIFE, WELL ARRANGED.</div></div></div></div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
        <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:items-start"><div data-reveal><div className="section-kicker">MADE AROUND YOU</div><h2 className="display-heading">A little less<br /><em>ordinary.</em></h2><p className="mt-6 max-w-sm text-sm leading-7 text-charcoal/65">A birthday, a weekend away, an important arrival or an impromptu escape. Our concierge helps turn the idea into a considered plan.</p><Link href="/concierge" className="btn-dark mt-8">Speak to our concierge ↗</Link></div>
          <div className="experience-book" data-reveal><div className="book-cover"><div className="book-seal">DM</div><span>THE PRIVATE COLLECTION</span><strong>Experiences<br /><em>worth remembering.</em></strong><small>LAGOS · ABUJA · CAPE TOWN</small></div><div className="book-page"><span>YOUR NEXT CHAPTER</span><h3>Tell us what<br />you have in mind.</h3><p>We will take care of the details.</p><Link href="/concierge">Begin your enquiry ↗</Link></div></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-20" data-reveal>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="section-kicker">AT YOUR SERVICE</p><h2 className="display-heading">What shall we <em>arrange?</em></h2></div><Link href="/concierge" className="text-sm underline underline-offset-4">All concierge services ↗</Link></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[["airport-pickup","✈","Airport pickup"],["private-chef","♨","Private chef"],["security-escort","◇","Security escort"],["table-reservation","♧","Table reservation"],["yacht-day","⌁","Yacht day"],["celebration-setup","✳","Celebration set-up"],["custom","＋","Something else"]].map(([key,icon,label])=><Link key={key} href={"/concierge?service="+key} className="flex items-center gap-4 border border-dune bg-white p-5 transition hover:-translate-y-1 hover:border-sunset"><span className="text-2xl text-sunset">{icon}</span><span className="font-display text-xl">{label}</span><span className="ml-auto text-slate">↗</span></Link>)}
        </div>
      </section>

      <section className="closing-cta relative overflow-hidden bg-[#eae3d5] px-6 py-24 text-center sm:py-32"><div className="floral-scramble" aria-hidden="true"><i>✳</i><i>✽</i><i>✿</i><i>✳</i><i>✽</i></div><div className="relative z-10 mx-auto max-w-3xl" data-reveal><div className="section-kicker">YOUR TIME. YOUR TERMS.</div><h2 className="display-heading">Shall we make<br /><em>something happen?</em></h2><p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-charcoal/65">Share the vision. We will help bring the right people, places and experiences together.</p><Link href="/concierge" className="btn-dark mt-8">Start planning ↗</Link></div></section>
    </>
  );
}
