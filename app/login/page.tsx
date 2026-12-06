import { redirect } from "next/navigation";
export default async function LegacyLogin({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/account" } = await searchParams;
  redirect(`/sign-in?next=${encodeURIComponent(next)}`);
}
