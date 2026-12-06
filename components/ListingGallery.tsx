"use client";

import Image from "next/image";
import { useState } from "react";

export default function ListingGallery({ title, images }: { title: string; images: string[] }) {
  const [active, setActive] = useState<number | null>(null);
  const gallery = images.length ? images : [];
  return (
    <>
      <section aria-label="Listing photographs" className="grid grid-cols-1 gap-2 md:grid-cols-[1.45fr_1fr]">
        <button type="button" onClick={() => gallery.length && setActive(0)} className="group relative h-[62vh] min-h-[360px] max-h-[680px] overflow-hidden bg-sand text-left md:h-[560px]">
          {gallery[0] ? <Image src={gallery[0]} alt={title} fill priority sizes="(max-width: 768px) 100vw, 60vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.02]" /> : <PhotoFallback title={title} />}
          <span className="absolute bottom-5 left-5 rounded-full bg-pearl/90 px-4 py-2 text-xs text-ink">View gallery</span>
        </button>
        <div className="hidden grid-cols-2 grid-rows-2 gap-2 md:grid">
          {[1, 2, 3, 4].map((index) => (
            <button key={index} type="button" onClick={() => gallery.length && setActive(Math.min(index, gallery.length - 1))} className="relative min-h-0 overflow-hidden bg-sand">
              {gallery[index] ? <Image src={gallery[index]} alt={`${title} photograph ${index + 1}`} fill sizes="25vw" className="object-cover transition-transform duration-700 hover:scale-[1.03]" /> : <PhotoFallback title="Photography to come" compact />}
            </button>
          ))}
        </div>
      </section>
      {gallery.length > 0 && active !== null && (
        <div role="dialog" aria-modal="true" aria-label="Photo gallery" className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-4" onClick={() => setActive(null)}>
          <button type="button" aria-label="Close gallery" onClick={() => setActive(null)} className="absolute right-5 top-5 rounded-full border border-white/30 px-4 py-2 text-sm text-white">Close ✕</button>
          <button type="button" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); setActive((active + gallery.length - 1) % gallery.length); }} className="absolute left-4 rounded-full bg-white/15 px-4 py-3 text-white">‹</button>
          <div className="relative h-[80vh] w-full max-w-6xl" onClick={(event) => event.stopPropagation()}>
            <Image src={gallery[active]} alt={title} fill sizes="100vw" className="object-contain" />
          </div>
          <button type="button" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); setActive((active + 1) % gallery.length); }} className="absolute right-4 rounded-full bg-white/15 px-4 py-3 text-white">›</button>
          <p className="absolute bottom-5 text-sm text-white">{active + 1} / {gallery.length}</p>
        </div>
      )}
    </>
  );
}

function PhotoFallback({ title, compact = false }: { title: string; compact?: boolean }) {
  return <div className="flex h-full min-h-0 w-full flex-col items-center justify-center bg-gradient-to-br from-sand via-[#E9DFD1] to-dune p-5 text-center text-lagoon">
    <span className="font-display text-3xl">{compact ? "ARCH & AFTERGLOW" : title}</span>
    {!compact && <span className="mt-3 text-[10px] uppercase tracking-[0.22em] text-slate">Photography to come</span>}
  </div>;
}
