import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "@/app/login/actions";
import { paymentsEnabled } from "@/lib/payments";
import PaymentActions from "@/components/PaymentActions";
import PaymentReturn from "@/components/PaymentReturn";
import { redirect } from "next/navigation";

const money = (kobo: number | null) =>
  kobo === null ? "Awaiting quote" : new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(kobo / 100);

export default async function Account({ searchParams }: { searchParams: Promise<{ reference?: string; trxref?: string }> }) {
  const c = await getCustomer();
  if (!c) redirect("/login");
  const params = await searchParams;
  const reference = params.reference || params.trxref;
  const bookings = await db.booking.findMany({
    where: { customerId: c.id },
    include: { listing: true, payments: { where: { verifiedAt: { not: null } } } },
    orderBy: { createdAt: "desc" },
  });
  const canPay = paymentsEnabled();

  return (
    <main className="pb-24 pt-32">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-4xl">Welcome, {c.name}</h1>
        <PaymentReturn reference={reference} />
        <h2 className="mb-4 mt-10 text-2xl">Your booking requests</h2>
        {bookings.length === 0 ? (
          <p className="text-charcoal/70">No requests yet.</p>
        ) : (
          <ul className="divide-y divide-charcoal/10 bg-white">
            {bookings.map((b) => {
              const paid = b.payments.reduce((sum, payment) => sum + payment.amountKobo, 0);
              const balance = b.totalKobo === null ? null : Math.max(0, b.totalKobo - paid);
              return (
                <li key={b.id} className="p-4">
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-medium">{b.reference} · {b.listing.title}</span>
                    <span className="uppercase tracking-widest text-gold-dark">{b.status.replaceAll("_", " ")}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-charcoal/70">
                    <span>Total: {money(b.totalKobo)}</span>
                    <span>Paid: {money(paid)}</span>
                    <span>Balance: {money(balance)}</span>
                  </div>
                  {canPay && <PaymentActions bookingId={b.id} status={b.status} />}
                </li>
              );
            })}
          </ul>
        )}
        <form action={logout} className="mt-10"><button className="btn-dark">Sign out</button></form>
      </div>
    </main>
  );
}
