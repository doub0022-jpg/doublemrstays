import { getCustomer } from "@/lib/auth";
import { updateProfile } from "./actions";

export default async function AccountProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const customer = await getCustomer();
  const query = await searchParams;
  if (!customer) return null;
  return <section className="max-w-2xl"><h1 className="font-display text-4xl">Your profile</h1><p className="mt-2 text-sm text-slate">Keep your contact details up to date for a smoother reservation.</p>
    {query.saved && <p role="status" className="mt-5 rounded-xl bg-sand p-3 text-sm text-lagoon">Your details have been updated.</p>}
    {query.error && <p role="alert" className="mt-5 rounded-xl bg-sand p-3 text-sm text-error">Please enter a name with at least two characters.</p>}
    <form action={updateProfile} className="mt-7 space-y-5 rounded-3xl border border-dune bg-white p-6">
      <label className="block text-sm font-semibold">Full name<input name="name" required minLength={2} maxLength={100} defaultValue={customer.name} className="field mt-2" /></label>
      <label className="block text-sm font-semibold">Email address<input type="email" value={customer.email} readOnly className="field mt-2 bg-sand/60 text-slate" /><span className="mt-1 block text-xs font-normal text-slate">Your sign-in email is managed by your identity provider.</span></label>
      <label className="block text-sm font-semibold">Phone number<input name="phone" type="tel" maxLength={30} defaultValue={customer.phone ?? ""} placeholder="+234…" className="field mt-2" /></label>
      <button className="btn btn-gold">Save changes</button>
    </form>
  </section>;
}
