import type {Metadata} from "next";
import UnsubscribeClient from "@/components/UnsubscribeClient";
export const metadata:Metadata={title:"Unsubscribe",robots:{index:false,follow:false}};
export default async function UnsubscribePage({searchParams}:{searchParams:Promise<{token?:string}>}){const {token}=await searchParams;return <main className="grid min-h-[65vh] place-items-center bg-ivory px-6 pt-24 text-center"><div className="max-w-lg"><p className="eyebrow">EMAIL PREFERENCES</p><h1 className="mt-4 text-4xl">Manage your updates.</h1><UnsubscribeClient token={token??""}/></div></main>;}