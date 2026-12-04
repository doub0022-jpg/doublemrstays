"use client";

import { useState } from "react";

export default function PaymentActions({ bookingId, status }: { bookingId: string; status: string }) {
  const [busy, setBusy] = useState<"deposit" | "full" | null>(null);
  const [error, setError] = useState("");

  async function pay(kind: "deposit" | "full") {
    setBusy(kind);
    setError("");
    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, kind }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.authorizationUrl !== "string") {
        throw new Error(result.error || "Payment could not be started.");
      }
      window.location.assign(result.authorizationUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Payment could not be started.");
      setBusy(null);
    }
  }

  if (status !== "APPROVED" && status !== "DEPOSIT_PAID") return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {status === "APPROVED" && (
        <button type="button" onClick={() => pay("deposit")} disabled={busy !== null} className="btn-dark min-h-[44px] disabled:opacity-60">
          {busy === "deposit" ? "Opening checkout…" : "Pay 30% deposit"}
        </button>
      )}
      <button type="button" onClick={() => pay("full")} disabled={busy !== null} className="min-h-[44px] border border-emerald px-4 py-2 text-sm text-emerald disabled:opacity-60">
        {busy === "full" ? "Opening checkout…" : status === "DEPOSIT_PAID" ? "Pay remaining balance" : "Pay in full"}
      </button>
      {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
    </div>
  );
}
