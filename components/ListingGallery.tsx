"use client";

import Image from "next/image";
import { useState } from "react";

export default function ListingGallery({ title, images }: { title: string; images: string[] }) {
  const [active, setActive] = useState<number | null>(null);
  const gallery = images.filter(Boolean);
  const open = (index: number) => { if (gallery.length) setActive(index); };
  const previous = () => setActive((current) => current === null ? null : (current + gallery.length - 1) % gallery.length);
  const next = () => setActive((current) => current === null ? null : (current + 1) % gallery.length);

  return <>
    <section aria-label="Listing photographs" className="relative -mx-5 overflow-hidden sm:mx-0">
      <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-0 pb-2 md:hidden">
        {(gallery.length ? gallery : ["", "", ""]).map((src, index) => (
          <button key={src || index} type="button" onClick={() => open(index)} aria-label={src ? `Open photograph ${index + 1}` : "Photography placeholder"}
            className="relative h-[62vh] min-h-[390px] max-h-[650px] w-[88vw] shrink-0 snap-center overflow-hidden bg-sand first:ml-0">
            {src ? <Image src={src} alt={`${title}, photograph ${index + 1}`} fill priority={index === 0} sizes="88vw" className="object-cover" /> : <PhotoFallback title={title} />}
            {index === 0 && <span className="absolute bottom-5 left-5 rounded-full bg-pearl/90 px-4 py-2 text-xs text-ink">Swipe to explore · View photos</span>}
          </button>
        ))}
      </div>
      <div className="hidden gap-2 md:grid md:grid-cols-[1.45fr_1fr]">
        <button type="button" onClick={() => open(0)} aria-label="Open main photograph"
          className="group relative h-[560px] overflow-hidden rounded-t-[9999px] bg-sand text-left">
          {gallery[0] ? <Image src={gallery[0]} alt={title} fill priority sizes="(max-width: 1024px) 55vw, 60vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.02]" /> : <PhotoFallback title={title} />}
          <span className="absolute bottom-6 left-6 rounded-full bg-pearl/90 px-4 py-2 text-xs text-ink">View gallery</span>
        </button>
        <div className="grid grid-cols-2 grid-rows-2 gap-2">
          {[1, 2, 3, 4].map((index) => (
            <button key={index} type="button" onClick={() => open(Math.min(index, Math.max(gallery.length - 1, 0)))} aria-label={`Open photograph ${index + 1}`} className="relative min-h-0 overflow-hidden bg-sand">
              {gallery[index] ? <Image src={gallery[index]} alt={`${title}, photograph ${index + 1}`} fill sizes="22vw" className="object-cover transition-transform duration-700 hover:scale-[1.03]" /> : <PhotoFallback title="Photography to come" compact />}
            </button>
          ))}
        </div>
      </div>
      {gallery.length > 0 && <button type="button" onClick={() => open(0)} className="absolute bottom-5 right-5 hidden rounded-full border border-white/70 bg-ink/65 px-4 py-2 text-xs font-semibold text-white backdrop-blur md:block">All {gallery.length} photos</button>}
    </section>

    {gallery.length > 0 && active !== null && (
      <div role="dialog" aria-modal="true" aria-label="Photo gallery" className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-4" onClick={() => setActive(null)}>
        <button type="button" aria-label="Close gallery" onClick={() => setActive(null)} className="absolute right-5 top-5 rounded-full border border-white/30 px-4 py-2 text-sm text-white">Close ×</button>
        <button type="button" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); previous(); }} className="absolute left-4 z-10 rounded-full bg-white/15 px-4 py-3 text-2xl text-white">‹</button>
        <div className="relative h-[80vh] w-full max-w-6xl" onClick={(event) => event.stopPropagation()}>
          <Image src={gallery[active]} alt={`${title}, photograph ${active + 1}`} fill sizes="100vw" className="object-contain" />
        </div>
        <button type="button" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); next(); }} className="absolute right-4 z-10 rounded-full bg-white/15 px-4 py-3 text-2xl text-white">›</button>
        <p className="absolute bottom-5 text-sm text-white">{active + 1} / {gallery.length}</p>
      </div>
    )}
  </>;
}

function PhotoFallback({ title, compact = false }: { title: string; compact?: boolean }) {
  return <div className="flex h-full min-h-0 w-full flex-col items-center justify-center bg-gradient-to-br from-sand via-[#E9DFD1] to-dune p-5 text-center text-lagoon">
    <span className="font-display text-3xl">{compact ? "ARCH & AFTERGLOW" : title}</span>
    {!compact && <span className="mt-3 text-[10px] uppercase tracking-[0.22em] text-slate">Photo placeholder</span>}
  </div>;
}
