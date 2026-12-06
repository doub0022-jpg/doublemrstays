"use server";

import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import { db } from "@/lib/db";

export async function updateProfile(formData: FormData) {
  const customer = await getCustomer();
  if (!customer) redirect("/sign-in");
  const name = String(formData.get("name") || "").trim().slice(0, 100);
  const phone = String(formData.get("phone") || "").trim().slice(0, 30);
  if (name.length < 2) redirect("/account/profile?error=name");
  await db.customer.update({ where: { id: customer.id }, data: { name, phone: phone || null } });
  redirect("/account/profile?saved=1");
}
