import { describe, it, expect } from "vitest";
import { calculatePrice } from "../lib/pricing-core";
import { calculateRefund } from "../lib/refunds";
describe("server pricing", () => {
 it("calculates nights, fees, tax and refundable deposit in kobo", () => {
  const q=calculatePrice({nightlyRateKobo:10000000,nights:2,settings:{cleaningFeeKobo:100000,serviceFeeBasisPoints:1000,refundableDepositKobo:500000,taxBasisPoints:750}});
  expect(q.accommodationKobo).toBe(20000000); expect(q.serviceFeeKobo).toBe(2010000); expect(q.taxKobo).toBe(1658250); expect(q.totalKobo).toBe(24268250);
 });
 it("rejects client-selected add-ons not in server settings", () => expect(()=>calculatePrice({nightlyRateKobo:100,nights:1,settings:{addOns:[]},selectedAddOns:[{id:"fake",quantity:1}]})).toThrow());
 it("prices only enabled add-ons", () => { const q=calculatePrice({nightlyRateKobo:1000,nights:1,settings:{addOns:[{id:"breakfast",label:"Breakfast",priceKobo:250,enabled:true}]},selectedAddOns:[{id:"breakfast",quantity:2}]}); expect(q.addOnsKobo).toBe(500); });
 it("rejects invalid nights",()=>expect(()=>calculatePrice({nightlyRateKobo:100,nights:0})).toThrow());
});
describe("cancellation refund calculation",()=>{
 it("calculates an approved percentage and retained fee",()=>expect(calculateRefund({paidKobo:10000,cancelledAt:new Date(),checkInAt:new Date(),policy:"flexible",refundBasisPoints:8000,retainedFeeKobo:500}).refundKobo).toBe(7500));
 it("defaults to no refund until policy is confirmed",()=>expect(calculateRefund({paidKobo:10000,cancelledAt:new Date(),checkInAt:new Date(),policy:"strict"}).refundKobo).toBe(0));
});
