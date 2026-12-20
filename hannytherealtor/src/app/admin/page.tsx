"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { ArrowUpRight, ImagePlus, LogOut, Plus, ShieldCheck, Trash2 } from "lucide-react";

type ConciergeRequest = { id: string; request_type: string; message: string; preferred_contact: string | null; status: string; created_at: string; };
type Listing = {
  id: string; title: string; listing_type: string; area: string | null;
  city: string; price_amount: number | null; currency: string; status: string;
};

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaQrCode, setMfaQrCode] = useState("");
  const [mfaSecret, setMfaSecret] = useState("");
  const [checking, setChecking] = useState(true);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [requests, setRequests] = useState<ConciergeRequest[]>([]);
  const [busy, setBusy] = useState(false);
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [form, setForm] = useState({
    title: "", listing_type: "stay", description: "", area: "", city: "Lagos",
    address: "", price_amount: "", currency: "NGN", price_unit: "night",
    bedrooms: "", bathrooms: "", max_guests: "", country_code: "NG", status: "draft",
  });

  useEffect(() => {
    const client = supabase;
    if (!client) { setError("The database connection is not configured."); setChecking(false); return; }
    let mounted = true;

    const authorize = async (current: { id: string } | null) => {
      if (!current) {
        if (mounted) { setUser(null); setRole(""); setMfaRequired(false); setChecking(false); }
        return;
      }

      const { data: membership, error: membershipError } = await client
        .from("admin_memberships")
        .select("role,active")
        .eq("user_id", current.id)
        .maybeSingle();

      if (!mounted) return;
      if (membershipError || !membership?.active || !["owner", "manager"].includes(membership.role)) {
        await client.auth.signOut();
        setUser(null);
        setRole("");
        setError("This account does not have an active owner or manager membership.");
        setChecking(false);
        return;
      }

      const { error: profileError } = await client.from("profiles").upsert({
        id: current.id,
        full_name: "Hanny Administrator",
      });
      if (profileError) {
        setError("Your administrator profile could not be prepared: " + profileError.message);
        setChecking(false);
        return;
      }

      setRole(membership.role);
      setMfaRequired(true);
      setUser(current);

      const { data: assurance, error: assuranceError } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!mounted) return;
      if (assuranceError) {
        setError("Could not verify multi-factor authentication. Please sign in again.");
        setChecking(false);
        return;
      }

      if (assurance.currentLevel === "aal2") {
        setMfaRequired(false);
      } else {
        const { data: factors, error: factorError } = await client.auth.mfa.listFactors();
        if (!mounted) return;
        if (factorError) {
          setError("Could not load your authenticator. Please try again.");
        } else {
          const verifiedFactor = factors?.totp?.find((factor) => factor.status === "verified");
          setMfaFactorId(verifiedFactor?.id || "");
        }
        setMfaRequired(true);
      }
      setChecking(false);
    };

    client.auth.getUser().then(({ data, error: authError }) => {
      if (authError && mounted) setError(authError.message);
      void authorize(data.user);
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      void authorize(session?.user ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function beginMfaSetup() {
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "HannyTherealtor Admin",
    });
    if (enrollError || !data) {
      setError(enrollError?.message || "Could not start authenticator setup.");
    } else {
      setMfaFactorId(data.id);
      setMfaQrCode(data.totp.qr_code);
      setMfaSecret(data.totp.secret);
      setMfaCode("");
    }
    setBusy(false);
  }

  async function verifyMfa(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !mfaFactorId) return;
    setBusy(true);
    setError("");
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
      factorId: mfaFactorId,
      code: mfaCode.trim(),
    });
    if (verifyError) {
      setError(verifyError.message);
    } else {
      const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance?.currentLevel === "aal2") {
        setMfaRequired(false);
        setMfaQrCode("");
        setMfaSecret("");
        setMfaCode("");
        setNotice("Multi-factor authentication verified.");
      } else {
        setError("The session has not reached the required security level. Try again.");
      }
    }
    setBusy(false);
  }

  async function loadListings() {
    if (!supabase || !user) return;
    const { data, error: loadError } = await supabase.from("listings")
      .select("id,title,listing_type,area,city,price_amount,currency,status")
      .order("created_at", { ascending: false });
    if (loadError) setError(loadError.message);
    else setListings((data || []) as Listing[]);
  }


  async function writeAudit(action: string, entityId: string, metadata: Record<string, string | number | boolean | null> = {}, entityType = "listing") {
    if (!supabase || !user) return;
    const { error: auditError } = await supabase.from("audit_log").insert({
      actor_id: user.id,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
    });
    if (auditError) setError("The listing change was saved, but its audit entry failed: " + auditError.message);
  }


  async function loadRequests() {
    if (!supabase || !user) return;
    const { data, error: loadError } = await supabase.from("concierge_requests")
      .select("id,request_type,message,preferred_contact,status,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (loadError) setError("Could not load concierge requests: " + loadError.message);
    else setRequests((data || []) as ConciergeRequest[]);
  }

  async function updateRequestStatus(id: string, status: string) {
    if (!supabase) return;
    const { error: updateError } = await supabase.from("concierge_requests").update({ status }).eq("id", id);
    if (updateError) setError(updateError.message);
    else {
      await writeAudit("concierge.status_updated", id, { status }, "concierge_request");
      setNotice("Concierge request updated.");
      await loadRequests();
    }
  }

  useEffect(() => {
    if (user && !mfaRequired) { void loadListings(); void loadRequests(); }
  }, [user, mfaRequired]);

  async function sendLink(event: FormEvent) {
    event.preventDefault(); setError(""); setBusy(true);
    if (!supabase || !email.trim()) {
      setError("Enter the email address for your existing administrator account."); setBusy(false); return;
    }
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.origin + "/admin", shouldCreateUser: false },
    });
    if (authError) setError(authError.message);
    else setSent(true);
    setBusy(false);
  }

  async function saveListing(event: FormEvent) {
    event.preventDefault(); if (!supabase || !user) return;
    setBusy(true); setError(""); setNotice("");
    const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
    if (photos && Array.from(photos).some(file => !allowedImageTypes.includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setError("Photos must be JPG, PNG, WebP or AVIF and no larger than 10 MB each.");
      setBusy(false);
      return;
    }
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

        const path = user.id + "/" + data.id + "/" + Date.now() + "-" + file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const { error: uploadError } = await supabase.storage.from("hanny-listings").upload(path, file, { upsert: false });
        if (uploadError) { setError("Listing saved, but a photo failed to upload: " + uploadError.message); continue; }
        const { error: mediaError } = await supabase.from("listing_media").insert({ listing_id: data.id, storage_path: path, sort_order: index });
        if (mediaError) setError("Listing saved, but photo details failed: " + mediaError.message);
      }
    }
    await writeAudit("listing.created", data.id, { title: form.title.trim(), status: form.status });
    setNotice(form.status === "published" ? "Listing published." : "Draft saved. It is not visible to the public yet.");
    setForm({ title: "", listing_type: "stay", description: "", area: "", city: "Lagos", address: "", price_amount: "", currency: "NGN", price_unit: "night", bedrooms: "", bathrooms: "", max_guests: "", country_code: "NG", status: "draft" });
    setPhotos(null); await loadListings(); setBusy(false);
  }

  async function updateStatus(id: string, status: string) {
    if (!supabase) return;
    const { error: updateError } = await supabase.from("listings").update({ status }).eq("id", id);
    if (updateError) setError(updateError.message); else { await writeAudit("listing.status_updated", id, { status }); setNotice("Listing updated."); await loadListings(); }
  }

  async function deleteListing(id: string) {
    if (!supabase || !window.confirm("Delete this listing permanently?")) return;
    const { error: deleteError } = await supabase.from("listings").delete().eq("id", id);
    if (deleteError) setError(deleteError.message); else { await writeAudit("listing.deleted", id); setNotice("Listing deleted."); await loadListings(); }
  }

  if (checking) return <main className="min-h-screen bg-[#f7f7f4] p-8 text-sm text-slate-600">Checking administrator access…</main>;

  if (mfaRequired) return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f7f4] px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-[#e8e5dc] bg-white p-7 shadow-sm">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5edda] text-[#98752d]"><ShieldCheck size={24}/></div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#98752d]">Administrator security</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#202a27]">Verify your identity</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Owner and manager actions require a verified authenticator and a high-assurance session.</p>
        {mfaQrCode ? <div className="mt-5 rounded-2xl bg-[#f7f7f4] p-4 text-center"><img src={mfaQrCode} alt="Authenticator setup QR code" className="mx-auto h-48 w-48"/><p className="mt-3 break-all text-xs text-slate-600">Manual setup key: {mfaSecret}</p></div> : null}
        {!mfaFactorId ? <button disabled={busy} onClick={beginMfaSetup} className="mt-6 w-full rounded-xl bg-[#202a27] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Preparing…" : "Set up an authenticator"}</button> : (
          <form onSubmit={verifyMfa} className="mt-6 space-y-4">
            <label className="block text-xs font-semibold text-slate-600">Six-digit authenticator code
              <input value={mfaCode} onChange={event => setMfaCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-center text-lg tracking-[.4em] outline-none focus:border-[#98752d]"/>
            </label>
            <button disabled={busy || mfaCode.length !== 6} className="w-full rounded-xl bg-[#202a27] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Verifying…" : "Verify and continue"}</button>
          </form>
        )}
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        <button onClick={() => supabase?.auth.signOut()} className="mt-5 text-sm font-medium text-slate-500">Sign out</button>
      </section>
    </main>
  );

  if (!user) return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f7f4] px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-[#e8e5dc] bg-white p-7 shadow-sm">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5edda] text-[#98752d]"><ShieldCheck size={24}/></div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#98752d]">HannyTherealtor</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#202a27]">Admin Studio</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">A private space to manage your listings and platform content.</p>
        {sent ? <div className="mt-6 rounded-2xl bg-[#f0f7f3] p-4 text-sm leading-6 text-[#245b42]">A secure sign-in link has been requested for <strong>{email.trim()}</strong>. Check your inbox and open the link on this device. If the email does not arrive, check your spam folder.</div> : (
          <form onSubmit={sendLink} className="mt-7 space-y-4">
            <label className="block text-xs font-semibold text-slate-600">Administrator email
              <input value={email} onChange={e => setEmail(e.target.value)} type="email" required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#98752d]" />
            </label>
            <button disabled={busy} className="w-full rounded-xl bg-[#202a27] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Sending…" : "Email me a secure sign-in link"}</button>
          </form>
        )}
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        <a href="/" className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-slate-500">Return to website <ArrowUpRight size={15}/></a>
      </section>
    </main>
  );

  return (
    <main className="min-h-screen bg-[#f7f7f4] text-[#202a27]">
      <header className="border-b border-[#e8e5dc] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#98752d]">HannyTherealtor</p><h1 className="mt-1 text-xl font-semibold">Admin Studio · {role}</h1></div>
          <button onClick={() => supabase?.auth.signOut()} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"><LogOut size={16}/> Sign out</button>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-7 px-5 py-8 lg:grid-cols-[1.1fr_.9fr]">
        <section className="rounded-3xl border border-[#e8e5dc] bg-white p-5 sm:p-7">
          <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#98752d]">Create content</p><h2 className="mt-1 text-2xl font-semibold">Add a new listing</h2><p className="mt-2 text-sm text-slate-500">Enter the details as if you were creating a post. Save as a draft or publish it.</p></div>
          <form onSubmit={saveListing} className="space-y-4">
            <label className="block text-sm font-medium">Listing title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Three-bedroom apartment in Lekki" className="admin-input"/></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">Category<select value={form.listing_type} onChange={e=>setForm({...form,listing_type:e.target.value})} className="admin-input"><option value="stay">Apartment / shortlet / hotel</option><option value="property">House / villa / real estate</option><option value="car">Car</option><option value="cruise">Boat / yacht / cruise</option><option value="experience">Experience</option><option value="service">Concierge service</option></select></label>
              <label className="block text-sm font-medium">Publication<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} className="admin-input"><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label>
            </div>
            <label className="block text-sm font-medium">Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={4} placeholder="Describe the listing, what is included and important details…" className="admin-input"/></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">Area<input value={form.area} onChange={e=>setForm({...form,area:e.target.value})} placeholder="Lekki Phase 1" className="admin-input"/></label>
              <label className="block text-sm font-medium">City<input required value={form.city} onChange={e=>setForm({...form,city:e.target.value})} className="admin-input"/></label>
            </div>
            <label className="block text-sm font-medium">Street address (optional)<input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className="admin-input"/></label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <label className="block text-sm font-medium">Price<input type="number" min="0" value={form.price_amount} onChange={e=>setForm({...form,price_amount:e.target.value})} placeholder="150000" className="admin-input"/></label>
              <label className="block text-sm font-medium">Currency<select value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})} className="admin-input"><option value="NGN">NGN ₦</option><option value="USD">USD $</option><option value="ZAR">ZAR R</option><option value="GBP">GBP £</option></select></label>
              <label className="block text-sm font-medium">Price unit<select value={form.price_unit} onChange={e=>setForm({...form,price_unit:e.target.value})} className="admin-input"><option value="night">Per night</option><option value="day">Per day</option><option value="hour">Per hour</option><option value="trip">Per trip</option><option value="total">Total price</option></select></label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-sm font-medium">Bedrooms<input type="number" min="0" value={form.bedrooms} onChange={e=>setForm({...form,bedrooms:e.target.value})} className="admin-input"/></label>
              <label className="block text-sm font-medium">Bathrooms<input type="number" min="0" value={form.bathrooms} onChange={e=>setForm({...form,bathrooms:e.target.value})} className="admin-input"/></label>
              <label className="block text-sm font-medium">Max guests<input type="number" min="1" value={form.max_guests} onChange={e=>setForm({...form,max_guests:e.target.value})} className="admin-input"/></label>
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-4 text-sm">
              <ImagePlus className="text-[#98752d]" size={22}/><span className="min-w-0 flex-1"><strong className="block">Upload listing photos</strong><span className="text-xs text-slate-500">JPG, PNG or WebP · up to 5 MB each</span></span>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>setPhotos(e.target.files)} className="max-w-[135px] text-xs"/>
            </label>
            {photos?.length ? <p className="text-xs text-slate-500">{photos.length} photo(s) selected</p> : null}
            <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#202a27] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60"><Plus size={17}/>{busy ? "Saving listing…" : form.status === "published" ? "Publish listing" : "Save draft"}</button>
          </form>
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        </section>
        <section className="rounded-3xl border border-[#e8e5dc] bg-white p-5 sm:p-7">
          <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#98752d]">Your inventory</p><h2 className="mt-1 text-2xl font-semibold">Manage listings</h2><p className="mt-2 text-sm text-slate-500">Edit publication status or remove a listing.</p></div>
          {listings.length === 0 ? <div className="rounded-2xl bg-[#f7f7f4] p-6 text-center text-sm text-slate-500">No listings yet. Add your first one using the form.</div> : <div className="space-y-3">{listings.map(item=><article key={item.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold">{item.title}</h3><p className="mt-1 text-xs text-slate-500">{item.listing_type} · {[item.area,item.city].filter(Boolean).join(", ")}</p><p className="mt-2 text-xs font-semibold text-[#98752d]">{item.currency} {item.price_amount?.toLocaleString() || "Price not set"} · {item.status}</p></div><button onClick={()=>deleteListing(item.id)} aria-label="Delete listing" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={17}/></button></div><div className="mt-3 flex gap-2">{item.status==="published" ? <button onClick={()=>updateStatus(item.id,"draft")} className="rounded-lg border px-3 py-2 text-xs font-semibold">Unpublish</button> : <button onClick={()=>updateStatus(item.id,"published")} className="rounded-lg bg-[#202a27] px-3 py-2 text-xs font-semibold text-white">Publish</button>}</div></article>)}</div>}
          <div className="mt-7 rounded-2xl bg-[#f7f7f4] p-4 text-xs leading-5 text-slate-500"><ShieldCheck size={17} className="mb-2 text-[#98752d]"/>Access is granted through an active database owner/manager membership and verified multi-factor authentication. Draft listings remain private. Published listings are real inventory, not demo content.</div>
        </section>
      </div>
      <section className="mx-auto max-w-6xl px-5 pb-10">
        <div className="rounded-3xl border border-[#e8e5dc] bg-white p-5 sm:p-7">
          <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#98752d]">Customer support</p><h2 className="mt-1 text-2xl font-semibold">Concierge inbox</h2><p className="mt-2 text-sm text-slate-500">Requests submitted by signed-in customers.</p></div>
          {requests.length === 0 ? <p className="rounded-2xl bg-[#f7f7f4] p-6 text-center text-sm text-slate-500">No concierge requests have been submitted.</p> : <div className="space-y-3">{requests.map(request => <article key={request.id} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-[#98752d]">{request.request_type}</p><p className="mt-1 text-xs text-slate-500">{new Date(request.created_at).toLocaleString("en-NG")} · {request.preferred_contact || "No preferred contact"}</p></div><select aria-label="Request status" value={request.status} onChange={event => void updateRequestStatus(request.id, event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs"><option value="new">New</option><option value="assigned">Assigned</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{request.message}</p>
          </article>)}</div>}
        </div>
      </section>
    </main>
  );
}
