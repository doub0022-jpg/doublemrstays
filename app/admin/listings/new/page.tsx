import ListingForm from "../ListingForm";
import { requireRole } from "@/lib/auth";
export default async function NewListing(){await requireRole("owner","manager");return <section><p className="eyebrow">INVENTORY</p><h1 className="mb-6 mt-2 font-display text-4xl">New listing</h1><ListingForm/></section>}