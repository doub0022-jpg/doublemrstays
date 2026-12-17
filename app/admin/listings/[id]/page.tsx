import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase/server";
import ListingForm from "../ListingForm";
export default async function EditListing({params}:{params:Promise<{id:string}>}){await requireRole("owner","manager");const {id}=await params;const db=await supabaseServer();const {data,error}=await db.from("listings").select("*").eq("id",id).maybeSingle();if(error||!data)notFound();return <section><p className="eyebrow">INVENTORY / EDIT</p><h1 className="mb-6 mt-2 font-display text-4xl">Edit listing</h1><ListingForm listing={data}/></section>;}