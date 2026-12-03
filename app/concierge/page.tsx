import EnquiryForm from "@/components/EnquiryForm";
import { waLink } from "@/lib/config";
export default async function Concierge({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  return (
    <main className="pb-24 pt-32"><div className="mx-auto max-w-4xl px-6">
      <h1 className="text-5xl">DOUBLEMRSTAYS Concierge</h1>
      <p className="mt-4 text-charcoal/70">Find me a luxury penthouse in Lagos. Arrange a private yacht for my birthday. An executive car with a chauffeur. A weekend in Cape Town.</p>
      <div className="mt-10"><EnquiryForm service={service} /></div>
      <p className="mt-8 text-sm">Prefer to chat? <a className="underline" href={waLink("Hello, I would like concierge assistance")}>Message us on WhatsApp</a>.</p>
    </div></main>
  );
}
