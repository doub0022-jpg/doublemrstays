import "server-only";
import { db } from "@/lib/db";
import { CHECKOUT_DEFAULTS } from "@/content/business";

export type AddOnSelection = { id: string; quantity: number };
export type PriceQuote = {
  currency: "NGN"; nights: number; nightlyRateKobo: number; accommodationKobo: number;
  cleaningFeeKobo: number; serviceFeeKobo: number; refundableDepositKobo: number;
  addOns: { id: string; label: string; quantity: number; unitKobo: number; totalKobo: number }[];
  addOnsKobo: number; taxableSubtotalKobo: number; taxKobo: number; totalKobo: number;
};
type SiteSettings = {
  cleaningFeeKobo?: number; serviceFeeBasisPoints?: number; refundableDepositKobo?: number;
  taxBasisPoints?: number; addOns?: { id: string; label: string; priceKobo: number; enabled: boolean }[];
};
export function calculatePrice(input: {
  nightlyRateKobo: number; nights: number; settings?: SiteSettings; selectedAddOns?: AddOnSelection[];
}): PriceQuote {
  const { nightlyRateKobo, nights } = input;
  if (!Number.isSafeInteger(nightlyRateKobo) || nightlyRateKobo < 0 || !Number.isInteger(nights) || nights < 1 || nights > 365) throw new Error("Invalid pricing inputs");
  const s = input.settings ?? {};
  const addOns = (input.selectedAddOns ?? []).map(selection => {
    const item = (s.addOns ?? []).find(a => a.id === selection.id && a.enabled);
    if (!item || !Number.isInteger(selection.quantity) || selection.quantity < 1 || selection.quantity > 20) throw new Error("Invalid add-on selection");
    return { id: item.id, label: item.label, quantity: selection.quantity, unitKobo: item.priceKobo, totalKobo: item.priceKobo * selection.quantity };
  });
  const accommodationKobo = nightlyRateKobo * nights;
  const cleaningFeeKobo = s.cleaningFeeKobo ?? CHECKOUT_DEFAULTS.cleaningFeeKobo;
  const refundableDepositKobo = s.refundableDepositKobo ?? CHECKOUT_DEFAULTS.refundableDepositKobo;
  const serviceFeeKobo = Math.round((accommodationKobo + cleaningFeeKobo) * (s.serviceFeeBasisPoints ?? CHECKOUT_DEFAULTS.serviceFeeBasisPoints) / 10000);
  const addOnsKobo = addOns.reduce((sum, item) => sum + item.totalKobo, 0);
  const taxableSubtotalKobo = accommodationKobo + cleaningFeeKobo + serviceFeeKobo + addOnsKobo;
  const taxKobo = Math.round(taxableSubtotalKobo * (s.taxBasisPoints ?? CHECKOUT_DEFAULTS.taxBasisPoints) / 10000);
  return { currency: "NGN", nights, nightlyRateKobo, accommodationKobo, cleaningFeeKobo, serviceFeeKobo, refundableDepositKobo, addOns, addOnsKobo, taxableSubtotalKobo, taxKobo, totalKobo: taxableSubtotalKobo + refundableDepositKobo + taxKobo };
}
export async function quoteListing(listingId: string, start: Date, end: Date, selectedAddOns: AddOnSelection[] = []) {
  const listing = await db.listing.findFirst({ where: { id: listingId, verified: true } });
  if (!listing) throw new Error("Listing unavailable");
  const nights = Math.ceil((end.getTime() - start.getTime()) / 86400000);
  if (!Number.isFinite(nights) || nights < 1 || nights > 365 || start < new Date()) throw new Error("Choose valid future dates");
  const settingsRow = await db.$queryRaw<Array<{ value: unknown }>>`SELECT value FROM public.site_settings WHERE key = 'checkout' LIMIT 1`;
  const settings = (settingsRow[0]?.value ?? {}) as SiteSettings;
  return { listing, quote: calculatePrice({ nightlyRateKobo: listing.priceKobo, nights, settings, selectedAddOns }) };
}
