"use client";
import { useState } from "react";
export default function PaymentCheckoutButton({bookingId,kind}:{bookingId:string;kind:"deposit"|"full"}){
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function checkout(){setBusy(true);setError("");try{const response=await fetch("/api/payments/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({bookingId})});const result=await response.json().catch(()=>({}));if(!response.ok||!result.authorization_url)throw new Error(result.error||"Unable to start checkout");window.location.assign(result.authorization_url);}catch(e){setError(e instanceof Error?e.message:"Unable to start checkout");setBusy(false);}}
 return <div><button type="button" onClick={checkout} disabled={busy} className="btn-dark">{busy?"Opening secure checkout…":kind==="deposit"?"Pay 30% deposit":"Pay outstanding balance"}</button>{error&&<p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}</div>;
}
