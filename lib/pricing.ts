import "server-only";
import {db} from "@/lib/db";
import {calculatePrice,type AddOnSelection,type CheckoutSettings} from "@/lib/pricing-core";
export {calculatePrice};
export type {AddOnSelection,PriceQuote} from "@/lib/pricing-core";
export async function quoteListing(listingId:string,start:Date,end:Date,selectedAddOns:AddOnSelection[]=[]){
 const listing=await db.listing.findFirst({where:{id:listingId,verified:true}});if(!listing)throw new Error("Listing unavailable");
 const nights=Math.ceil((end.getTime()-start.getTime())/86400000);if(!Number.isFinite(nights)||nights<1||nights>365||start<new Date())throw new Error("Choose valid future dates");
 const rows=await db.$queryRaw<Array<{value:unknown}>>`SELECT value FROM public.site_settings WHERE key='checkout' LIMIT 1`;
 return{listing,quote:calculatePrice({nightlyRateKobo:listing.priceKobo,nights,settings:(rows[0]?.value??{}) as CheckoutSettings,selectedAddOns})};
}
