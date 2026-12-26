"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next")?.startsWith("/") && !params.get("next")?.startsWith("//") ? params.get("next")! : "/";
  const [mode, setMode] = useState<"login"|"signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(), password,
          options: { data: { full_name: name.trim() }, emailRedirectTo: location.origin + "/auth/callback?next=" + encodeURIComponent(next) },
        });
        if (error) throw error;
        setMessage("Registration received. Check your email and verify your address before signing in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (error) throw error;
        router.replace(next); router.refresh();
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Authentication failed."); }
    finally { setBusy(false); }
  }

  async function google() {
    setBusy(true); setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: location.origin + "/auth/callback?next=" + encodeURIComponent(next) },
      });
      if (error) throw error;
    } catch (err) { setError(err instanceof Error ? err.message : "Google sign-in failed."); setBusy(false); }
  }

  return <main className="min-h-screen bg-[#F4F8F9] px-5 py-12 text-slate-800"><section className="mx-auto max-w-md rounded-3xl border border-[#dcebec] bg-white p-7 shadow-xl">
    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0F8B8D]">HANNYTHEREALTOR</p>
    <h1 className="mt-3 text-3xl font-semibold text-[#0F8B8D]">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
    <p className="mt-2 text-sm text-slate-500">Secure access to your bookings and account.</p>
    <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm"><button type="button" onClick={()=>setMode("login")} className={mode==="login"?"rounded-lg bg-white p-2 font-semibold shadow":"p-2"}>Log in</button><button type="button" onClick={()=>setMode("signup")} className={mode==="signup"?"rounded-lg bg-white p-2 font-semibold shadow":"p-2"}>Register</button></div>
    <button type="button" disabled={busy} onClick={google} className="mt-5 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold disabled:opacity-60">Continue with Google</button>
    <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200"/><span>OR WITH EMAIL</span><span className="h-px flex-1 bg-slate-200"/></div>
    <form onSubmit={submit} className="space-y-4">
      {mode==="signup" && <label className="block text-sm font-medium">Full name<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>}
      <label className="block text-sm font-medium">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>
      <label className="block text-sm font-medium">Password<input required minLength={10} type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==="login"?"current-password":"new-password"} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/><span className="mt-1 block text-xs text-slate-400">Use at least 10 characters.</span></label>
      {mode==="login" && <div className="text-right"><Link className="text-sm font-medium text-[#0F8B8D]" href="/forgot-password">Forgot password?</Link></div>}
      <button disabled={busy} className="w-full rounded-xl bg-[#0F8B8D] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60">{busy?"Please wait…":mode==="login"?"Log in":"Create account"}</button>
    </form>
    {message && <p role="status" className="mt-4 rounded-xl bg-teal-50 p-3 text-sm text-teal-800">{message}</p>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {params.get("error") && <p role="alert" className="mt-4 text-sm text-red-700">The sign-in link could not be verified. Request a new link or try again.</p>}
    <p className="mt-6 text-center text-xs text-slate-400">By continuing, you agree to the website terms and privacy notice.</p>
    <Link href="/" className="mt-5 block text-center text-sm text-slate-500">Return to website</Link>
  </section></main>;
}
