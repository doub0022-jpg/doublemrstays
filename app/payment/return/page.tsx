import type {Metadata} from "next";
import PaymentReturnClient from "@/components/PaymentReturnClient";
export const metadata:Metadata={title:"Payment status",robots:{index:false,follow:false}};
export default async function PaymentReturnPage({searchParams}:{searchParams:Promise<{reference?:string}>}){const {reference}=await searchParams;return <PaymentReturnClient reference={reference??""}/>;}
