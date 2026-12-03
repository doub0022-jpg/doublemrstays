"use client";
import { useState } from "react";

export default function EnquiryForm({ service = "", listingId = "", booking = false }: { service?: string; listingId?: string; booking?: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setMessage("");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const liveBooking = booking && process.env.NEXT_PUBLIC_DEMO_MODE === "false";
      const response = await fetch(liveBooking ? "/api/bookings" : "/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(liveBooking
          ? { listingId, start: body.start, end: body.end, guests: Number(body.guests), notes: body.notes }
          : { ...body, listingId }),
      });
      if (response.status === 401 && liveBooking) {
        window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "We could not submit your request.");
      setState("sent");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not send your request.");
      setState("error");
    }
  }

  if (state === "sent") return <p role="status" className="bg-emerald p-6 text-ivory">Thank you. Your request has been received. It is not a confirmed booking: we will verify availability and reply to you.</p>;

  const f = (n: string, l: string, t = "text", req = false) => (
    <div><label className="label" htmlFor={n}>{l}</label><input id={n} name={n} type={t} required={req} min={t === "number" ? 1 : undefined} className="field" /></div>
  );
  const liveBooking = booking && process.env.NEXT_PUBLIC_DEMO_MODE === "false";

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {f("name", "Full name", "text", true)}{f("email", "Email", "email", true)}{f("phone", "Phone number", "tel", true)}
      <div><label className="label" htmlFor="service">Desired service</label><input id="service" name="service" defaultValue={service} required className="field" /></div>
      {liveBooking ? <>{f("start", "Check-in / start date", "date", true)}{f("end", "Check-out / end date", "date", true)}{f("guests", "Number of guests", "number", true)}</> : <>{f("destination", "Destination")}{f("date", booking ? "Preferred dates" : "Preferred date")}{f("budget", "Budget")}{f("guests", "Number of guests", "number")}</>}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="sm:col-span-2"><label className="label" htmlFor="notes">Special requirements</label><textarea id="notes" name="notes" rows={4} className="field py-2" /></div>
      <div className="sm:col-span-2"><button disabled={state === "sending"} className="btn-dark">{state === "sending" ? "Sending…" : liveBooking ? "Submit booking request" : booking ? "Submit booking enquiry" : "Send to concierge"}</button>
        {state === "error" && <p role="alert" className="mt-2 text-sm text-red-700">{message} Please try again or contact us on WhatsApp or doub0022@gmail.com.</p>}
      </div>
    </form>
  );
}
