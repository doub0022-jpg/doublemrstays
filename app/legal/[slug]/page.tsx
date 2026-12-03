import { notFound } from "next/navigation";
const PAGES: Record<string, [string, string]> = {
  terms: ["Terms and Conditions", "Replace with your terms. A booking request is not a confirmed booking until DOUBLEMRSTAYS verifies availability, approves it and receives payment."],
  privacy: ["Privacy Policy", "Replace with your privacy policy: what personal data is collected (name, email, phone, booking details), why, who processes it (Supabase, payment providers, email service) and how to request deletion."],
  cancellation: ["Cancellation Policy", "Replace with your cancellation and refund rules for stays, vehicles, cruises and experiences."],
  faq: ["Frequently Asked Questions", "Add your real questions and answers here, for example how booking requests, deposits and payments work."],
};
export default async function Legal({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = PAGES[slug]; if (!p) notFound();
  return (<main className="pb-24 pt-32"><div className="mx-auto max-w-3xl px-6"><h1 className="text-4xl">{p[0]}</h1>
    <p className="mt-6 bg-gold/20 p-3 text-sm">Draft placeholder. Have a qualified lawyer review your final wording before launch.</p><p className="mt-6">{p[1]}</p></div></main>);
}
