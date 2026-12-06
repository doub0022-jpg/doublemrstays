"use client";
import {useEffect,useState} from "react";
type Choice="accepted"|"rejected";
const STORAGE_KEY="dmr-cookie-choice-v1";
export default function CookieNotice(){
 const [choice,setChoice]=useState<Choice|null>(null);
 const [visible,setVisible]=useState(false);
 useEffect(()=>{const saved=window.localStorage.getItem(STORAGE_KEY) as Choice|null;if(saved==="accepted"||saved==="rejected")setChoice(saved);else setVisible(true);},[]);
 function choose(value:Choice){window.localStorage.setItem(STORAGE_KEY,value);setChoice(value);setVisible(false);}
 if(!visible||choice)return null;
 return <aside aria-label="Cookie preferences" className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl border border-dune bg-pearl p-5 shadow-2xl sm:inset-x-6 sm:bottom-6 sm:p-6">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
   <div className="max-w-xl"><p className="font-display text-2xl">Your privacy matters.</p><p className="mt-2 text-xs leading-6 text-slate">We use essential technologies for site security and core functions. Optional analytics and advertising cookies are currently disabled. Read our <a className="underline" href="/legal/cookies">Cookie Policy</a>.</p></div>
   <div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={()=>choose("rejected")} className="min-h-11 border border-dune px-4 text-xs font-semibold">Essential only</button><button type="button" onClick={()=>choose("accepted")} className="btn btn-dark">Accept</button></div>
  </div>
 </aside>;
}
