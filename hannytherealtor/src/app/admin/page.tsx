"use client";

import { useEffect, useState } from "react";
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
  const [mfaMode, setMfaMode] = useState<"none" | "enroll" | "challenge">("none");
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaQr, setMfaQr] = useState("");
  const [mfaSecret, setMfaSecret] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaMessage, setMfaMessage] = useState("");
  const [photos, setPhotos] = useState<FileList | null>(null);
  const [form, setForm] = useState({
    title: "", listing_type: "stay", description: "", area: "", city: "Lagos",
    address: "", price_amount: "", currency: "NGN", price_unit: "night",
    bedrooms: "", bathrooms: "", max_guests: "", country_code: "NG", status: "draft",
  });

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setError("The database connection is not configured.");
      setChecking(false);
      return;
    }
    const authClient = client;

    let active = true;
    let lastCheckedUserId: string | null = null;
    async function verifyMembership(current: any) {
      if (lastCheckedUserId === current.id) return;
      lastCheckedUserId = current.id;
      const { data: membership, error: membershipError } = await authClient
        .from("admin_memberships")
        .select("role,active")
        .eq("user_id", current.id)
        .maybeSingle();

      if (!active) return;
      if (membershipError || !membership?.active || !["owner", "manager"].includes(membership.role)) {
        setUser(null);
        setError("This account does not have an active administrator role.");
        setChecking(false);
        void authClient.auth.signOut();
        return;
      }

      const { data: assurance, error: assuranceError } = await authClient.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!active) return;
      if (assuranceError) {
        setError("Unable to verify administrator security level.");
        setChecking(false);
        return;
      }
      if (assurance.currentLevel === "aal2") {
        setUser(current);
        setMfaMode("none");
        setError("");
        setChecking(false);
        return;
      }

      const { data: factors, error: factorsError } = await authClient.auth.mfa.listFactors();
      if (!active) return;
      if (factorsError) {
        setError("Unable to check administrator authenticator setup.");
        setChecking(false);
        return;
      }

      const verifiedFactor = factors.totp.find((factor: any) => factor.status === "verified");
      if (verifiedFactor) {
        setUser(current);
        setMfaFactorId(verifiedFactor.id);
        setMfaMode("challenge");
        setMfaMessage("");
        setChecking(false);
        return;
      }

      const pendingFactor = factors.totp.find((factor: any) => factor.status !== "verified");
      if (pendingFactor) {
        await authClient.auth.mfa.unenroll({ factorId: pendingFactor.id });
      }
      const { data: enrollment, error: enrollmentError } = await authClient.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "HannyTheRealtor Admin",
      });
      if (!active) return;
      if (enrollmentError || !enrollment) {
        setError("Could not start authenticator setup. Please sign out and try again.");
        setChecking(false);
        return;
      }

      setUser(current);
      setMfaFactorId(enrollment.id);
      setMfaQr(enrollment.totp.qr_code);
      setMfaSecret(enrollment.totp.secret);
      setMfaMode("enroll");
      setMfaMessage("");
      setChecking(false);
    }

    authClient.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError || !data.user) {
        setUser(null);
        setChecking(false);
        return;
      }
      void verifyMembership(data.user);
    });

    const { data: listener } = authClient.auth.onAuthStateChange((_event, session) => {
      const current = session?.user;
      if (!current) {
        lastCheckedUserId = null;
        setUser(null);
        setMfaMode("none");
        setChecking(false);
        return;
      }
      setChecking(true);
      void verifyMembership(current);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function loadListings() {
    if (!supabase || !user) return;
    const { data, error: loadError } = await supabase.from("listings")
      .select("id,title,listing_type,area,city,price_amount,currency,status")
      .order("created_at", { ascending: false });
    if (loadError) setError(loadError.message);
    else setListings((data || []) as Listing[]);
  }

  useEffect(() => { if (user && mfaMode === "none") void loadListings(); }, [user, mfaMode]);

  async function sendLink(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const requestedEmail = email.toLowerCase().trim();
    if (!supabase || requestedEmail !== ADMIN_EMAIL) {
      setError("Use the authorised administrator email address.");
      setBusy(false);
      return;
    }
    const { error: authError } = await supabase.auth.signInWithOtp({
      email: requestedEmail,
      options: {
        emailRedirectTo: window.location.origin + "/admin",
        shouldCreateUser: false,
      },
    });
    if (authError) setError("Unable to send the sign-in link. Please try again.");
    else setSent(true);
    setBusy(false);
  }

  async function saveListing(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !user) return;
    setBusy(true);
    setError("");
    setNotice("");

    const title = form.title.trim();
    const city = form.city.trim();
    const description = form.description.trim();
    const area = form.area.trim();
    const address = form.address.trim();
    const price = form.price_amount.trim() ? Number(form.price_amount) : null;
    const bedrooms = form.bedrooms.trim() ? Number(form.bedrooms) : null;
    const bathrooms = form.bathrooms.trim() ? Number(form.bathrooms) : null;
    const maxGuests = form.max_guests.trim() ? Number(form.max_guests) : null;
    const allowedTypes = ["stay", "hotel", "car", "cruise", "experience", "property", "service"];
    const allowedCurrencies = ["NGN", "USD", "ZAR", "GBP"];
    const allowedUnits = ["night", "day", "hour", "trip", "total"];

    if (!title || title.length > 120 || !city || city.length > 100 ||
        description.length > 5000 || area.length > 100 || address.length > 180) {
      setError("Check the listing title, location and description lengths.");
      setBusy(false);
      return;
    }
    if (!allowedTypes.includes(form.listing_type) ||
        !allowedCurrencies.includes(form.currency) ||
        !allowedUnits.includes(form.price_unit) ||
        !["draft", "published"].includes(form.status)) {
      setError("One or more listing options are invalid.");
      setBusy(false);
      return;
    }
    if (price !== null && (!Number.isFinite(price) || price < 0 || price > 1_000_000_000_000)) {
      setError("Enter a valid non-negative price.");
      setBusy(false);
      return;
    }
    for (const [label, value, min, max] of [
      ["Bedrooms", bedrooms, 0, 100],
      ["Bathrooms", bathrooms, 0, 100],
      ["Maximum guests", maxGuests, 1, 500],
    ] as const) {
      if (value !== null && (!Number.isInteger(value) || value < min || value > max)) {
        setError(label + " must be a valid whole number.");
        setBusy(false);
        return;
      }
    }

    const selectedPhotos = photos ? Array.from(photos) : [];
    if (selectedPhotos.length > 8) {
      setError("Upload no more than 8 photos per listing.");
      setBusy(false);
      return;
    }

    const preparedPhotos: { file: File; type: "image/jpeg" | "image/png" | "image/webp"; extension: string }[] = [];
    for (const file of selectedPhotos) {
      if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
        setError("Each photo must be under 5 MB.");
        setBusy(false);
        return;
      }
      const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const jpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
      const png = bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
      const ascii = (slice: Uint8Array) => String.fromCharCode(...slice);
      const webp = bytes.length >= 12 && ascii(bytes.slice(0, 4)) === "RIFF" && ascii(bytes.slice(8, 12)) === "WEBP";
      const type = jpeg ? "image/jpeg" : png ? "image/png" : webp ? "image/webp" : null;
      if (!type || (file.type && file.type !== type)) {
        setError("Only genuine JPG, PNG and WebP photos are accepted.");
        setBusy(false);
        return;
      }
      preparedPhotos.push({ file, type, extension: type === "image/jpeg" ? "jpg" : type.split("/")[1] });
    }

    try {
      const slug = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + crypto.randomUUID().slice(0, 8);
      const { data, error: insertError } = await supabase.from("listings").insert({
        title, slug, listing_type: form.listing_type,
        description: description || null,
        area: area || null,
        city,
        address: address || null,
        price_amount: price,
        currency: form.currency,
        price_unit: form.price_unit,
        bedrooms,
        bathrooms,
        max_guests: maxGuests,
        country_code: "NG",
        owner_id: user.id,
        status: form.status,
        is_sample: false,
      }).select("id").single();

      if (insertError || !data) {
        setError(insertError?.message || "Could not save this listing.");
        setBusy(false);
        return;
      }

      for (let index = 0; index < preparedPhotos.length; index++) {
        const photo = preparedPhotos[index];
        const storagePath = user.id + "/" + data.id + "/" + crypto.randomUUID() + "." + photo.extension;
        const { error: uploadError } = await supabase.storage.from("hanny-listings").upload(storagePath, photo.file, {
          upsert: false,
          contentType: photo.type,
        });
        if (uploadError) {
          setError("Listing saved, but a photo failed to upload: " + uploadError.message);
          continue;
        }
        const { error: mediaError } = await supabase.from("listing_media").insert({
          listing_id: data.id,
          storage_path: storagePath,
          sort_order: index,
        });
        if (mediaError) {
          await supabase.storage.from("hanny-listings").remove([storagePath]);
          setError("Listing saved, but its photo record could not be saved.");
        }
      }

      const { error: auditError } = await supabase.from("audit_log").insert({
        actor_id: user.id,
        action: "listing.created",
        entity_type: "listing",
        entity_id: data.id,
        metadata: { title, status: form.status },
      });
      if (auditError) {
        setError("Listing saved, but the audit record could not be written.");
      } else {
        setNotice(form.status === "published" ? "Listing published." : "Draft saved. It is not visible to the public yet.");
      }

      setForm({
        title: "", listing_type: "stay", description: "", area: "", city: "Lagos",
        address: "", price_amount: "", currency: "NGN", price_unit: "night",
        bedrooms: "", bathrooms: "", max_guests: "", country_code: "NG", status: "draft",
      });
      setPhotos(null);
      await loadListings();
    } catch {
      setError("The listing could not be saved. Please try again.");
    }
    setBusy(false);
  }

  async function verifyMfa() {
    if (!supabase || !mfaFactorId || !/^\d{6,8}$/.test(mfaCode.trim())) {
      setMfaMessage("Enter the current 6–8 digit authenticator code.");
      return;
    }
    setBusy(true);
    setMfaMessage("");
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
      if (challengeError || !challenge) throw challengeError || new Error("Could not start MFA verification.");
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      });
      if (verifyError) throw verifyError;
      const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assuranceError || assurance.currentLevel !== "aal2") throw new Error("The session has not reached the required security level.");
      setMfaMode("none");
      setMfaCode("");
      setMfaQr("");
      setMfaSecret("");
      setMfaMessage("");
      setNotice("Administrator multi-factor authentication verified.");
    } catch (err) {
      setMfaMessage(err instanceof Error ? err.message : "Verification failed. Try a new code.");
    }
    setBusy(false);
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

  if (checking) return <main className="min-h-screen bg-[#f7f7f4] p-8 text-sm text-slate-600">Checking administrator access…</main>;

  if (user && mfaMode !== "none") return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f7f4] px-5 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-[#e8e5dc] bg-white p-7 shadow-sm">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5edda] text-[#98752d]"><ShieldCheck size={24}/></div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#98752d]">Administrator security</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#202a27]">{mfaMode === "enroll" ? "Set up two-factor authentication" : "Verify your identity"}</h1>
        {mfaMode === "enroll" ? (
          <div className="mt-4 space-y-4 text-sm leading-6 text-slate-600">
            <p>Use an authenticator app such as Google Authenticator or Aegis. Scan this QR code, or add the account manually using the setup key below.</p>
            {mfaQr ? <div className="flex justify-center rounded-2xl bg-white p-4"><img src={mfaQr} alt="Authenticator setup QR code" className="h-48 w-48"/></div> : null}
            <div className="rounded-xl bg-[#f7f7f4] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Manual setup key</p>
              <code className="mt-2 block break-all text-sm font-semibold text-[#202a27]">{mfaSecret}</code>
            </div>
            <p>After adding the account, enter the current code shown in your authenticator app.</p>
          </div>
        ) : <p className="mt-3 text-sm leading-6 text-slate-600">Enter the current code from your administrator authenticator app to open Admin Studio.</p>}
        <form onSubmit={e => { e.preventDefault(); void verifyMfa(); }} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">Authenticator code
            <input value={mfaCode} onChange={e=>setMfaCode(e.target.value.replace(/\D/g,"").slice(0,8))} inputMode="numeric" autoComplete="one-time-code" maxLength={8} required className="admin-input mt-2" placeholder="123456"/>
          </label>
          <button disabled={busy || mfaCode.length < 6} className="w-full rounded-xl bg-[#202a27] px-4 py-3.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Verifying…" : "Verify and continue"}</button>
        </form>
        {mfaMessage && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{mfaMessage}</p>}
        <button onClick={() => void supabase?.auth.signOut()} className="mt-5 text-sm font-medium text-slate-500 underline">Sign out</button>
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
        {sent ? <div className="mt-6 rounded-2xl bg-[#f0f7f3] p-4 text-sm leading-6 text-[#245b42]">A secure sign-in link has been requested for <strong>{ADMIN_EMAIL}</strong>. Check your inbox and open the link on this device. If the email does not arrive, check your spam folder.</div> : (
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
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#98752d]">HannyTherealtor</p><h1 className="mt-1 text-xl font-semibold">Admin Studio</h1></div>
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
          <div className="mt-7 rounded-2xl bg-[#f7f7f4] p-4 text-xs leading-5 text-slate-500"><ShieldCheck size={17} className="mb-2 text-[#98752d]"/>Access is granted only to active owner and manager memberships. Draft listings remain private. Published listings are marked as real inventory, not demo content.</div>
        </section>
      </div>
    </main>
  );
}
