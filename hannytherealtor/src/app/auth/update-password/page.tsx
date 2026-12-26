"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const router=useRouter(); const [password,setPassword]=useState(""); const [confirm,setConfirm]=useState(""); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  async function submit(e:React.FormEvent){e.preventDefault();setError("");if(password.length<10){setError("Use at least 10 characters.");return;}if(password!==confirm){setError("The passwords do not match.");return;}setBusy(true);try{const {error}=await createSupabaseBrowserClient().auth.updateUser({password});if(error)throw error;router.replace("/login?updated=1");}catch(err){setError(err instanceof Error?err.message:"Password could not be updated.");}finally{setBusy(false);}}
  return <main className="min-h-screen bg-[#F4F8F9] px-5 py-12"><section className="mx-auto max-w-md rounded-3xl border border-[#dcebec] bg-white p-7 shadow-xl"><h1 className="text-3xl font-semibold text-[#0F8B8D]">Choose a new password</h1><form onSubmit={submit} className="mt-6 space-y-4"><label className="block text-sm">New password<input required minLength={10} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label><label className="block text-sm">Confirm password<input required type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label><button disabled={busy} className="w-full rounded-xl bg-[#0F8B8D] px-4 py-3 text-sm font-semibold text-white">{busy?"Saving…":"Update password"}</button></form>{error&&<p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}</section></main>;
}
