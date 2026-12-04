"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function PaymentReturn({ reference }: { reference?: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!reference) return;
    let active = true;
    async function verify() {
      setMessage("Confirming your payment securely…");
      try {
        const response = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.ok !== true) {
          if (active) setMessage("We could not confirm this payment yet. Please refresh shortly or contact the concierge with your reference.");
          return;
        }
        if (active) {
          setMessage("Payment confirmed. Your booking status has been updated.");
          router.refresh();
        }
      } catch {
        if (active) setMessage("We could not confirm this payment yet. Please refresh shortly or contact the concierge.");
      }
    }
    void verify();
    return () => { active = false; };
  }, [reference, router]);

  if (!reference) return null;
  return <p role="status" className="mb-6 border border-emerald/20 bg-white p-4 text-sm text-emerald">{message}</p>;
}
