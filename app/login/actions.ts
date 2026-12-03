"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
export async function login(_: string | null, fd: FormData) {
  const { error } = await (await supabaseServer()).auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
  if (error) return "Incorrect email or password.";
  const next = String(fd.get("next") || "/account");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/account");
}
export async function register(_: string | null, fd: FormData) {
  const password = String(fd.get("password"));
  if (password.length < 10) return "Use at least 10 characters.";
  const { error } = await (await supabaseServer()).auth.signUp({ email: String(fd.get("email")), password, options: { data: { name: String(fd.get("name")) } } });
  if (error) return "We could not create the account. Please try again.";
  return "Check your email to confirm your account, then sign in.";
}
export async function logout() { await (await supabaseServer()).auth.signOut(); redirect("/"); }
