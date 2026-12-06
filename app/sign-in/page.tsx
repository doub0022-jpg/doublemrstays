import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import SignInForm from "@/components/SignInForm";

export const metadata: Metadata = { title: "Sign in | DOUBLEMRSTAYS", robots: { index: false, follow: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; message?: string }> }) {
  const { next = "/account", message } = await searchParams;
  const { data: { user } } = await (await supabaseServer()).auth.getUser();
  if (user) redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/account");
  return <main className="min-h-[75vh] bg-pearl px-5 pb-24 pt-32">
    <div className="mx-auto max-w-xl text-center"><p className="eyebrow">WELCOME BACK</p><h1 className="mt-3 font-display text-5xl sm:text-6xl">Your world, in one place.</h1><p className="mx-auto mt-4 max-w-md text-sm leading-6 text-slate">Sign in to manage reservations, save places and keep your details close.</p></div>
    <div className="mt-10 rounded-3xl border border-dune bg-white p-6 shadow-soft sm:mx-auto sm:max-w-lg sm:p-9">
      <SignInForm next={next} />
      {message && <p className="mt-4 text-center text-sm text-slate">{message}</p>}
      <p className="mt-7 text-center text-xs text-slate">By continuing, you agree to our <Link className="underline" href="/legal/terms">Terms</Link> and <Link className="underline" href="/legal/privacy">Privacy Policy</Link>.</p>
    </div>
  </main>;
}
