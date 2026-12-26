"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { ArrowUpRight, ImagePlus, LogOut, Plus, ShieldCheck, Trash2 } from "lucide-react";

const ADMIN_EMAIL = "doub0022@gmail.com";
type Listing = {
  id: string; title: string; listing_type: string; area: string | null;
  city: string; price_amount: number | null; currency: string; status: string;
};

export default function AdminPage() {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [user, setUser] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [busy, setBusy] = useState(false);
  const [mfaStep, setMfaStep] = useState<"none" | "enroll" | "challenge">("none");
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaQrCode, setMfaQrCode] = useState("");
  const [mfaSecret, setMfaSecret] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const mfaCheckInProgress = useRef(false);

  async function continueWithMfa(current: any) {
    if (!supabase || mfaCheckInProgress.current) return;
    mfaCheckInProgress.current = true;
    setChecking(true);
    setError("");
    setMfaStep("none");
    try {
      const { data: assurance, error: assuranceError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assuranceError) throw assuranceError;

      if (assurance?.currentLevel === "aal2") {
        setUser(current);
        setMfaStep("none");
        await supabase.from("profiles").upsert({
          id: current.id,
          full_name: "Hanny Administrator",
        });
        return;
      }

      const { data: factors, error: factorsError } =
        await supabase.auth.mfa.listFactors();
      if (factorsError) throw factorsError;

      const verifiedTotp = factors?.totp?.find(
        (factor: { status: string }) => factor.status === "verified"
      );

      if (verifiedTotp) {
        setMfaFactorId(verifiedTotp.id);
        setMfaQrCode("");
        setMfaSecret("");
        setMfaStep("challenge");
      } else {
        const { data: enrollment, error: enrollmentError } =
          await supabase.auth.mfa.enroll({
            factorType: "totp",
            friendlyName: "HANNYTHEREALTOR Admin",
          });
        if (enrollmentError) throw enrollmentError;
        setMfaFactorId(enrollment.id);
        setMfaQrCode(enrollment.totp.qr_code);
        setMfaSecret(enrollment.totp.secret);
        setMfaStep("enroll");
      }
    } catch (mfaError) {
      setError(mfaError instanceof Error ? mfaError.message : "Could not prepare administrator MFA.");
      setMfaStep("none");
    } finally {
      mfaCheckInProgress.current = false;
      setChecking(false);
    }
  }

  async function verifyMfa(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !mfaFactorId || !mfaCode.trim()) return;
    setBusy(true);
    setError("");
    try {
      const { data: challenge, error: challengeError } =
        await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
      if (challengeError) throw challengeError;

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      });
      if (verifyError) throw verifyError;

      const { data: assurance, error: assuranceError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assuranceError) throw assuranceError;
      if (assurance?.currentLevel !== "aal2") {
        throw new Error("MFA verification did not establish an aal2 session. Please try again.");
      }

      const { data: authData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!authData.user || authData.user.email?.toLowerCase() !== ADMIN_EMAIL) {
        throw new Error("This account is not authorised to access the administrator area.");
      }

      setUser(authData.user);
      setMfaStep("none");
      setMfaQrCode("");
      setMfaSecret("");
      setMfaCode("");
      await supabase.from("profiles").upsert({
        id: authData.user.id,
        full_name: "Hanny Administrator",
      });
    } catch (mfaError) {
      setError(mfaError instanceof Error ? mfaError.message : "The authenticator code could not be verified.");
    } finally {
      setBusy(false);
    }
  }
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [form, setForm] = useState({
    title: "", listing_type: "stay", description: "", area: "", city: "Lagos",
    address: "", price_amount: "", currency: "NGN", price_unit: "night",
    bedrooms: "", bathrooms: "", max_guests: "", country_code: "NG", status: "draft",
  });

  useEffect(() => {
    const client = supabase;
    if (!client) { setError("The database connection is not configured."); setChecking(false); return; }

    client.auth.getUser().then(({ data, error: userError }) => {
      if (userError) {
        setError(userError.message);
        setChecking(false);
        return;
      }
      const current = data.user;
      if (current?.email?.toLowerCase() === ADMIN_EMAIL) {
        void continueWithMfa(current);
      } else {
        if (current) {
          void client.auth.signOut();
          setError("This account is not authorised to access the administrator area.");
        }
        setChecking(false);
      }
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      const current = session?.user;
      if (current?.email?.toLowerCase() === ADMIN_EMAIL) {
        window.setTimeout(() => void continueWithMfa(current), 0);
      } else {
        setUser(null);
        setMfaStep("none");
        if (current) {
          void client.auth.signOut();
          setError("This account is not authorised to access the administrator area.");
        }
        setChecking(false);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadListings() {
    if (!supabase || !user) return;
    const { data, error: loadError } = await supabase.from("listings")
      .select("id,title,listing_type,area,city,price_amount,currency,status")
      .eq("owner_id", user.id).order("created_at", { ascending: false });
    if (loadError) setError(loadError.message);
    else setListings((data || []) as Listing[]);
  }

  useEffect(() => { if (user) void loadListings(); }, [user]);

  async function sendLink(event: FormEvent) {
    event.preventDefault(); setError(""); setBusy(true);
    if (!supabase || email.toLowerCase().trim() !== ADMIN_EMAIL) {
      setError("Use the authorised administrator email address."); setBusy(false); return;
    }
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: ADMIN_EMAIL,
      options: { emailRedirectTo: window.location.origin + "/admin", shouldCreateUser: true },
    });
    if (authError) setError(authError.message);
    else setSent(true);
    setBusy(false);
  }

  async function saveListing(event: FormEvent) {
    event.preventDefault(); if (!supabase || !user) return;
    setBusy(true); setError(""); setNotice("");
    const slug = form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 7);
    const { data, error: insertError } = await supabase.from("listings").insert({
      title: form.title.trim(), slug, listing_type: form.listing_type,
      description: form.description.trim() || null, area: form.area.trim() || null,
      city: form.city.trim(), address: form.address.trim() || null,
      price_amount: form.price_amount ? Number(form.price_amount) : null,
      currency: form.currency, price_unit: form.price_unit,
      bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
      max_guests: form.max_guests ? Number(form.max_guests) : null,
      country_code: form.country_code, owner_id: user.id,
      status: form.status, is_sample: false,
    }).select("id").single();
    if (insertError || !data) {
      setError(insertError?.message || "Could not save this listing."); setBusy(false); return;
    }
    if (photos?.length) {
      for (let index = 0; index < photos.length; index++) {
        const file = photos[index];
        if (!file.type.startsWith("image/")) continue;
        const path = user.id + "/" + data.id + "/" + Date.now() + "-" + file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const { error: uploadError } = await supabase.storage.from("hanny-listings").upload(path, file, { upsert: false });
        if (uploadError) { setError("Listing saved, but a photo failed to upload: " + uploadError.message); continue; }
        const { error: mediaError } = await supabase.from("listing_media").insert({ listing_id: data.id, storage_path: path, sort_order: index });
        if (mediaError) setError("Listing saved, but photo details failed: " + mediaError.message);
      }
    }
    setNotice(form.status === "published" ? "Listing published." : "Draft saved. It is not visible to the public yet.");
    setForm({ title: "", listing_type: "stay", description: "", area: "", city: "Lagos", address: "", price_amount: "", currency: "NGN", price_unit: "night", bedrooms: "", bathrooms: "", max_guests: "", country_code: "NG", status: "draft" });
    setPhotos(null); await loadListings(); setBusy(false);
  }

  async function updateStatus(id: string, status: string) {
    if (!supabase) return;
    const { error: updateError } = await supabase.from("listings").update({ status }).eq("id", id);
    if (updateError) setError(updateError.message); else { setNotice("Listing updated."); await loadListings(); }
  }

  async function deleteListing(id: string) {
    if (!supabase || !window.confirm("Delete this listing permanently?")) return;
    const { error: deleteError } = await supabase.from("listings").delete().eq("id", id);
    if (deleteError) setError(deleteError.message); else { setNotice("Listing deleted."); await loadListings(); }
  }

  if (checking) return <main className="min-h-screen bg-[#F4F8F9] p-8 text-sm text-slate-600">Checking administrator access…</main>;

  if (!user) return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F8F9] px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-[#dcebec] bg-white p-7 shadow-sm">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5edda] text-[#0F8B8D]"><ShieldCheck size={24}/></div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0F8B8D]">HannyTherealtor</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#0F8B8D]">Admin Studio</h1>
        {mfaStep !== "none" ? (
          <>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {mfaStep === "enroll"
                ? "Set up an authenticator app to secure administrator access."
                : "Enter the current code from your authenticator app to continue."}
            </p>
            {mfaStep === "enroll" && mfaQrCode && (
              <div className="mt-6 space-y-3 text-center">
                <img src={mfaQrCode} alt="Scan this QR code with your authenticator app" className="mx-auto h-52 w-52 rounded-xl border border-slate-200 bg-white p-2" />
                <p className="text-xs leading-5 text-slate-500">Scan this QR code with your authenticator app, then enter the six-digit code below.</p>
                <div className="space-y-2 text-left">
                  <label htmlFor="mfa-setup-key" className="block text-xs font-semibold text-slate-600">Or enter this setup key manually</label>
                  <div className="flex gap-2">
                    <input id="mfa-setup-key" value={mfaSecret} readOnly onFocus={e => e.currentTarget.select()} className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs tracking-wider text-slate-700" />
                    <button type="button" onClick={() => void navigator.clipboard.writeText(mfaSecret)} className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">Copy key</button>
                  </div>
                </div>
              </div>
            )}
            <form onSubmit={verifyMfa} className="mt-6 space-y-4">
              <label className="block text-xs font-semibold text-slate-600">Authenticator code
                <input value={mfaCode} onChange={e => setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-center text-lg tracking-[.35em] outline-none focus:border-[#0F8B8D]" />
              </label>
              <button disabled={busy || mfaCode.length !== 6} className="w-full rounded-xl bg-[#0F8B8D] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Verifying…" : "Verify and continue"}</button>
            </form>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-slate-500">A private space to manage your listings and platform content.</p>
            {sent ? <div className="mt-6 rounded-2xl bg-[#f0f7f3] p-4 text-sm leading-6 text-[#245b42]">A secure sign-in link has been requested for <strong>{ADMIN_EMAIL}</strong>. Check your inbox and open the link on this device. If the email does not arrive, check your spam folder.</div> : (
              <form onSubmit={sendLink} className="mt-7 space-y-4">
                <label className="block text-xs font-semibold text-slate-600">Administrator email
                  <input value={email} onChange={e => setEmail(e.target.value)} type="email" required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#0F8B8D]" />
                </label>
                <button disabled={busy} className="w-full rounded-xl bg-[#0F8B8D] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Sending…" : "Email me a secure sign-in link"}</button>
              </form>
            )}
          </>
        )}
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        <a href="/" className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-slate-500">Return to website <ArrowUpRight size={15}/></a>
      </section>
    </main>
  );

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#F4F8F9] text-[#0F8B8D]">
      <header className="border-b border-[#dcebec] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#0F8B8D]">HannyTherealtor</p><h1 className="mt-1 text-xl font-semibold">Admin Studio</h1></div>
          <button onClick={() => supabase?.auth.signOut()} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"><LogOut size={16}/> Sign out</button>
        </div>
      </header>
      <div className="mx-auto grid w-full min-w-0 max-w-6xl grid-cols-1 gap-5 px-4 py-6 sm:px-5 sm:py-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,.95fr)] xl:items-start">
        <section className="w-full min-w-0 rounded-3xl border border-[#dcebec] bg-white p-4 sm:p-6 lg:p-7">
          <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#0F8B8D]">Create content</p><h2 className="mt-1 text-2xl font-semibold">Add a new listing</h2><p className="mt-2 text-sm text-slate-500">Enter the details as if you were creating a post. Save as a draft or publish it.</p></div>
          <form onSubmit={saveListing} className="space-y-4">
            <label className="block text-sm font-medium">Listing title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Three-bedroom apartment in Lekki" className="admin-input"/></label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">Category<select value={form.listing_type} onChange={e=>setForm({...form,listing_type:e.target.value})} className="admin-input"><option value="stay">Apartment / shortlet / hotel</option><option value="property">House / villa / real estate</option><option value="car">Car</option><option value="cruise">Boat / yacht / cruise</option><option value="experience">Experience</option><option value="service">Concierge service</option></select></label>
              <label className="block text-sm font-medium">Publication<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} className="admin-input"><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label>
            </div>
            <label className="block text-sm font-medium">Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={4} placeholder="Describe the listing, what is included and important details…" className="admin-input"/></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">Area<input value={form.area} onChange={e=>setForm({...form,area:e.target.value})} placeholder="Lekki Phase 1" className="admin-input"/></label>
              <label className="block text-sm font-medium">City<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})} className="admin-input"/></label>
            </div>
            <label className="block text-sm font-medium">Street address (optional)<input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className="admin-input"/></label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-sm font-medium">Price<input type="number" min="0" value={form.price_amount} onChange={e=>setForm({...form,price_amount:e.target.value})} placeholder="150000" className="admin-input"/></label>
              <label className="block text-sm font-medium">Currency<select value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})} className="admin-input"><option value="NGN">NGN ₦</option><option value="USD">USD $</option><option value="ZAR">ZAR R</option><option value="GBP">GBP £</option></select></label>
              <label className="block text-sm font-medium">Price unit<select value={form.price_unit} onChange={e=>setForm({...form,price_unit:e.target.value})} className="admin-input"><option value="night">Per night</option><option value="day">Per day</option><option value="hour">Per hour</option><option value="trip">Per trip</option><option value="total">Total price</option></select></label>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block text-sm font-medium">Bedrooms<input type="number" min="0" value={form.bedrooms} onChange={e=>setForm({...form,bedrooms:e.target.value})} className="admin-input"/></label>
              <label className="block text-sm font-medium">Bathrooms<input type="number" min="0" value={form.bathrooms} onChange={e=>setForm({...form,bathrooms:e.target.value})} className="admin-input"/></label>
              <label className="block text-sm font-medium">Max guests<input type="number" min="1" value={form.max_guests} onChange={e=>setForm({...form,max_guests:e.target.value})} className="admin-input"/></label>
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-4 text-sm">
              <ImagePlus className="text-[#0F8B8D]" size={22}/><span className="min-w-0 flex-1"><strong className="block">Upload listing photos</strong><span className="text-xs text-slate-500">JPG, PNG or WebP · up to 10 MB each</span></span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={e=>setPhotos(e.target.files)} className="max-w-[135px] text-xs"/>
            </label>
            {photos?.length ? <p className="text-xs text-slate-500">{photos.length} photo(s) selected</p> : null}
            <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F8B8D] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60"><Plus size={17}/>{busy ? "Saving listing…" : form.status === "published" ? "Publish listing" : "Save draft"}</button>
          </form>
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        </section>
        <section className="rounded-3xl border border-[#dcebec] bg-white p-5 sm:p-7">
          <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#0F8B8D]">Your inventory</p><h2 className="mt-1 text-2xl font-semibold">Manage listings</h2><p className="mt-2 text-sm text-slate-500">Edit publication status or remove a listing.</p></div>
          {listings.length === 0 ? <div className="rounded-2xl bg-[#F4F8F9] p-6 text-center text-sm text-slate-500">No listings yet. Add your first one using the form.</div> : <div className="space-y-3">{listings.map(item=><article key={item.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-xs text-slate-500">{item.listing_type} · {[item.area,item.city].filter(Boolean).join(", ")}</p><p className="mt-2 text-xs font-semibold text-[#0F8B8D]">{item.currency} {item.price_amount?.toLocaleString() || "Price not set"} · {item.status}</p></div><button onClick={()=>deleteListing(item.id)} aria-label="Delete listing" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={17}/></button></div><div className="mt-3 flex gap-2">{item.status==="published" ? <button onClick={()=>updateStatus(item.id,"draft")} className="rounded-lg border px-3 py-2 text-xs font-semibold">Unpublish</button> : <button onClick={()=>updateStatus(item.id,"published")} className="rounded-lg bg-[#0F8B8D] px-3 py-2 text-xs font-semibold text-white">Publish</button>}</div></article>)}</div>}
          <div className="mt-7 rounded-2xl bg-[#F4F8F9] p-4 text-xs leading-5 text-slate-500"><ShieldCheck size={17} className="mb-2 text-[#0F8B8D]"/>Only the authorised administrator email can access this area. Draft listings remain private. Published listings are marked as real inventory, not demo content.</div>
        </section>
      </div>
    </main>
  );
}
