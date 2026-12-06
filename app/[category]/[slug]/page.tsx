import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingDetailView from "@/components/ListingDetailView";
import { getListingDetail } from "@/lib/listing-detail";

type Props = { params: Promise<{ category: string; slug: string }> };
const valid = ["stays", "cars", "yachts", "experiences", "mobility", "cruises"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  if (!valid.includes(category)) return {};
  const data = await getListingDetail(category, slug);
  if (!data) return {};
  const { listing } = data;
  const canonicalCategory = category === "mobility" ? "cars" : category === "cruises" ? "yachts" : category;
  const canonical = `/${canonicalCategory}/${slug}`;
  return {
    title: `${listing.title} | DOUBLEMRSTAYS`,
    description: listing.description,
    alternates: { canonical },
    openGraph: {
      title: listing.title,
      description: listing.description,
      type: "website",
      images: listing.images[0] ? [{ url: listing.images[0], alt: listing.title }] : [],
    },
    twitter: { card: listing.images[0] ? "summary_large_image" : "summary", title: listing.title, description: listing.description },
  };
}

export default async function ListingDetailPage({ params }: Props) {
  const { category, slug } = await params;
  if (!valid.includes(category)) notFound();
  const data = await getListingDetail(category, slug);
  if (!data) notFound();
  const normalized = category === "mobility" ? "cars" : category === "cruises" ? "yachts" : category;
  return <ListingDetailView data={data} category={normalized} />;
}
