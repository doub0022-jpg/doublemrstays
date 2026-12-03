import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase/server";
import { db } from "./db";
// Links the Supabase user to a Customer row (created on first sign-in).
export async function getCustomer() {
  const { data: { user } } = await (await supabaseServer()).auth.getUser();
  if (!user) return null;
  return db.customer.upsert({ where: { authId: user.id }, update: {},
    create: { authId: user.id, email: user.email!, name: (user.user_metadata?.name as string) ?? user.email! } });
}
export async function requireAdmin() {
  const c = await getCustomer();
  if (!c || c.role !== "ADMIN") redirect("/login");
  return c;
}
