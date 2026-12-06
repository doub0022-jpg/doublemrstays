export const SITE = {
  name: "DOUBLEMRSTAYS",
  email: "doub0022@gmail.com",
  // Set NEXT_PUBLIC_WHATSAPP_NUMBER (digits only, with country code) when ready.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
};
export const NAV = [
  ["Home", "/"], ["Stays", "/stays"], ["Mobility", "/mobility"], ["Cruises", "/cruises"],
  ["Experiences", "/experiences"], ["Destinations", "/destinations"], ["Lagos Edit", "/lagos-edit"], ["Saved", "/wishlist"], ["Compare", "/compare"], ["Trip Planner", "/plan"], ["VIP", "/vip"], ["Concierge", "/concierge"],
  ["About Us", "/about"], ["Contact", "/contact"],
] as const;
export const waLink = (text: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : "/concierge";
