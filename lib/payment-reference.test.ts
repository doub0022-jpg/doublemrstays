import {describe,expect,it} from "vitest";
import {parsePaymentReference} from "./payment-reference";
describe("parsePaymentReference",()=>{
 it("parses deposit references",()=>expect(parsePaymentReference("DMR-ABC123-deposit-1765000000000")).toEqual({bookingReference:"DMR-ABC123",kind:"deposit"}));
 it("parses full payment references",()=>expect(parsePaymentReference("DMR-XYZ9-full-1765000000000")).toEqual({bookingReference:"DMR-XYZ9",kind:"full"}));
 it("rejects malformed references",()=>{expect(parsePaymentReference("DMR-ABC-deposit-no-time")).toBeNull();expect(parsePaymentReference("DMR-ABC-refund-1765000000000")).toBeNull();});
});
