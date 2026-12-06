/** Business-owned commercial rules. Confirm every TODO before accepting real payments. */
export const CANCELLATION_POLICIES = {
  flexible: { label: "Flexible", TODO: "Confirm refund window and retained fees with the business owner." },
  moderate: { label: "Moderate", TODO: "Confirm refund window and retained fees with the business owner." },
  strict: { label: "Strict", TODO: "Confirm refund window and retained fees with the business owner." },
} as const;

export const CHECKOUT_DEFAULTS = {
  holdMinutes: 15,
  cleaningFeeKobo: 0, // TODO: confirm per-listing cleaning fee source and amount.
  serviceFeeBasisPoints: 0, // TODO: confirm service-fee percentage.
  refundableDepositKobo: 0, // TODO: confirm refundable caution-deposit rules.
  taxBasisPoints: 0, // TODO: set only after tax treatment is confirmed.
} as const;


/** Membership benefits are editorial placeholders until commercial terms are approved. */
export const MEMBERSHIP_TIERS = [
 { name: "Essential", price: "Enquire for access", description: "A considered starting point for better stays and easier arrivals.", benefits: ["Priority concierge response — placeholder", "Member-only editorial picks — placeholder", "Dedicated booking assistance — placeholder"], note: "Benefits and eligibility to be confirmed." },
 { name: "Prestige", price: "Enquire for access", description: "More considered planning, with a closer relationship to the team.", benefits: ["Enhanced concierge access — placeholder", "Curated occasion planning — placeholder", "Preferred partner introductions — placeholder", "Member invitations — placeholder"], note: "Benefits and eligibility to be confirmed." },
 { name: "Black", price: "By invitation", description: "A private relationship for clients with more complex requirements.", benefits: ["Private client contact — placeholder", "Bespoke itinerary coordination — placeholder", "Priority request handling — placeholder", "Private invitations — placeholder"], note: "Invitation criteria and benefits to be confirmed." },
] as const;
