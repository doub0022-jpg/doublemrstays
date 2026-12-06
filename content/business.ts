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
