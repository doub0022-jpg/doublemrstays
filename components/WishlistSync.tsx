"use client";

import { useEffect } from "react";
const STORAGE_KEY = "doublemrstays:wishlist:v1";

export default function WishlistSync() {
  useEffect(() => {
    let active = true;
    async function merge() {
      try {
        const ids: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(ids) || !ids.length) return;
        const response = await fetch("/api/wishlist/merge", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ listingIds: ids.filter((id): id is string => typeof id === "string") }),
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!active || !Array.isArray(data.mergedIds)) return;
        const merged = new Set(data.mergedIds.filter((id: unknown): id is string => typeof id === "string"));
        const remaining = ids.filter((id): id is string => typeof id === "string" && !merged.has(id));
        if (remaining.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
        else localStorage.removeItem(STORAGE_KEY);
      } catch { /* Keep local saves for the next signed-in visit. */ }
    }
    void merge();
    return () => { active = false; };
  }, []);
  return null;
}
