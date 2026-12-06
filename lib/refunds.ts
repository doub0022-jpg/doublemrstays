import { CANCELLATION_POLICIES } from "../content/business";
export type CancellationPolicy = keyof typeof CANCELLATION_POLICIES;
/** Pure calculation; policy windows/rates remain intentionally unconfigured until business approval. */
export function calculateRefund(input: { paidKobo: number; cancelledAt: Date; checkInAt: Date; policy: CancellationPolicy; refundBasisPoints?: number; retainedFeeKobo?: number }) {
  if (!Number.isSafeInteger(input.paidKobo) || input.paidKobo < 0 || !Number.isFinite(input.cancelledAt.getTime()) || !Number.isFinite(input.checkInAt.getTime())) throw new Error("Invalid refund inputs");
  const basisPoints = input.refundBasisPoints ?? 0; // TODO: replace with approved policy schedule.
  if (!Number.isInteger(basisPoints) || basisPoints < 0 || basisPoints > 10000) throw new Error("Invalid refund rate");
  const grossRefundKobo = Math.floor(input.paidKobo * basisPoints / 10000);
  const refundKobo = Math.max(0, grossRefundKobo - Math.max(0, input.retainedFeeKobo ?? 0));
  return { policy: input.policy, refundKobo, retainedKobo: input.paidKobo - refundKobo, currency: "NGN" as const, policyStatus: CANCELLATION_POLICIES[input.policy].TODO };
}
