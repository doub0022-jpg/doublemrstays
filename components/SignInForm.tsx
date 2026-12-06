"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function SignInForm({ next = "/account" }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<"email" | "google" | null>(null);
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  async function sendMagicLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending("email"); setMessage("");
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}` },
    });
    setPending(null);
    setMessage(error ? error.message : "Check your inbox. Your secure sign-in link is on its way.");
  }

  async function continueWithGoogle() {
    setPending("google"); setMessage("");
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}` },
    });
    if (error) { setPending(null); setMessage(error.message); }
  }

  return <div className="mx-auto w-full max-w-md">
    <button type="button" onClick={continueWithGoogle} disabled={pending !== null} className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-dune bg-white px-5 text-sm font-semibold text-ink disabled:opacity-60">
      <span className="font-bold text-lg">G</span>{pending === "google" ? "Connecting…" : "Continue with Google"}
    </button>
    <div className="my-6 flex items-center gap-3 text-xs text-slate"><span className="h-px flex-1 bg-dune" />OR USE EMAIL<span className="h-px flex-1 bg-dune" /></div>
    <form onSubmit={sendMagicLink} className="space-y-4">
      <label className="block text-sm font-semibold text-ink" htmlFor="email">Email address</label>
      <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
      <button disabled={pending !== null} className="btn btn-gold w-full">{pending === "email" ? "Sending secure link…" : "Email me a sign-in link"}</button>
    </form>
    {message && <p role="status" className="mt-5 rounded-2xl bg-sand p-4 text-sm leading-6 text-slate">{message}</p>}
    <p className="mt-5 text-center text-xs leading-5 text-slate">No password required. The link expires for your security.</p>
  </div>;
}
