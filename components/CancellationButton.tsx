"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
export default function CancellationButton({bookingId,status}:{bookingId:string;status:string}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState(""),[reason,setReason]=useState(""),router=useRouter();
 const direct=status==="REQUESTED"||status==="INFO_NEEDED";
 async function submit(){setBusy(true);setError("");try{const r=await fetch("/api/bookings/cancellation",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({bookingId,reason})});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error||"Unable to submit request");setMessage(data.message||"Request submitted.");router.refresh();}catch(e){setError(e instanceof Error?e.message:"Unable to submit request");}finally{setBusy(false);}}
 return <div className="mt-4">{!direct&&<label className="mb-2 block max-w-lg"><span className="label">Reason for cancellation (optional)</span><textarea value={reason} onChange={e=>setReason(e.target.value)} maxLength={1000} rows={2} className="field py-2" placeholder="Tell the team what has changed."/></label>}<button type="button" onClick={submit} disabled={busy||!!message} className="min-h-10 border border-charcoal/25 px-4 text-xs font-semibold uppercase tracking-wider text-charcoal hover:border-gold hover:text-gold-dark disabled:opacity-50">{busy?"Submitting…":message?"Submitted":direct?"Cancel request":"Request cancellation review"}</button>{message&&<p role="status" className="mt-2 max-w-xl text-xs leading-5 text-charcoal/65">{message}</p>}{error&&<p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}</div>;
}
