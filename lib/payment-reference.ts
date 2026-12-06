export type PaymentKind = "deposit" | "full";
export function parsePaymentReference(reference:string):{bookingReference:string;kind:PaymentKind}|null {
 const parts=reference.split("-");
 if(parts.length<4)return null;
 const timestamp=parts.pop(), kind=parts.pop();
 if(!timestamp || !/^\d+$/.test(timestamp) || (kind!=="deposit" && kind!=="full"))return null;
 const bookingReference=parts.join("-");
 if(!/^DMR-[A-Z0-9]+$/.test(bookingReference))return null;
 return {bookingReference,kind};
}
