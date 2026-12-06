"use client";

import { useEffect, useState } from "react";
const STORAGE_KEY = "doublemrstays:wishlist:v1";

function readSaved(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : [];
  } catch { return []; }
}

export default function WishlistButton({ listingId, title }: { listingId: string; title: string }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    setSaved(readSaved().includes(listingId));
    setReady(true);
    fetch(`/api/wishlist?listingId=${encodeURIComponent(listingId)}`)
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        if (active && typeof data.saved === "boolean") setSaved(data.saved);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [listingId]);

  async function toggle() {
    const next = !saved;
    setSaved(next);
    const current = new Set(readSaved());
    if (next) current.add(listingId); else current.delete(listingId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...current]));
    try {
      const response = await fetch("/api/wishlist", {
        method: next ? "POST" : "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      if (response.ok) {
        const latest = new Set(readSaved());
        latest.delete(listingId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...latest]));
      }
    } catch { /* Offline and signed-out saves remain local until the next account sync. */ }
  }

  return <button type="button" onClick={toggle}
    aria-label={saved ? `Remove ${title} from saved listings` : `Save ${title}`}
    aria-pressed={saved} disabled={!ready}
    className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-pearl/90 text-xl text-lagoon shadow-sm backdrop-blur disabled:opacity-70">
    <span aria-hidden="true">{saved ? "♥" : "♡"}</span>
  </button>;
}
