import ListingForm from "@/components/ListingForm";import{requireModule}from"@/lib/auth";
export default async function NewListing(){await requireModule("listings");return <section><p className="eyebrow">INVENTORY</p><h1 className="mb-6 mt-2 font-display text-4xl">New listing</h1><ListingForm/></section>}
