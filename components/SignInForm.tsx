"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

const PRODUCTION_ORIGIN = "https://hannytherealtor-9ijjl570e-david-23cd.vercel.app";

export default function SignInForm({ next = "/account" }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  async function sendMagicLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${PRODUCTION_ORIGIN}/auth/callback?next=${encodeURIComponent(safeNext)}`,
      },
    });
    setPending(false);
    setMessage(error ? error.message : "Check your inbox. Your secure sign-in link is on its way.");
  }

  return <div className="mx-auto w-full max-w-md">
    <div className="my-6 flex items-center gap-3 text-xs text-slate"><span className="h-px flex-1 bg-dune" />EMAIL SIGN-IN<span className="h-px flex-1 bg-dune" /></div>
    <form onSubmit={sendMagicLink} className="space-y-4">
      <label className="block text-sm font-semibold text-ink" htmlFor="email">Email address</label>
      <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
      <button disabled={pending} className="btn btn-gold w-full">{pending ? "Sending secure link…" : "Email me a sign-in link"}</button>
    </form>
    {message && <p role="status" className="mt-5 rounded-2xl bg-sand p-4 text-sm leading-6 text-slate">{message}</p>}
    <p className="mt-5 text-center text-xs leading-5 text-slate">No password required. The link expires for your security.</p>
  </div>;
}
