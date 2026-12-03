export default function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "false") return null;
  return <div role="note" className="bg-gold px-4 py-2 text-center text-xs text-charcoal">Demonstration site. Listings, prices and bookings are samples. No payments are processed.</div>;
}
