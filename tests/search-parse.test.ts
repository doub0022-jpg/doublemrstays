import { describe, expect, it } from "vitest";
import { parseSearch } from "../lib/search/parse";

const now = new Date(2026, 11, 6, 9, 0, 0);
describe("parseSearch", () => {
  it("parses the example request into structured filters", () => {
    expect(parseSearch("2-bed in Lekki with pool for 4 guests under ₦300k tonight", now)).toMatchObject({
      type: "stays", location: "Lekki", bedrooms: 2, guests: 4, maxPrice: 300000,
      amenities: ["Pool"], startDate: "2026-12-06", endDate: "2026-12-07",
    });
  });
  it.each(["N300k", "300k naira", "₦0.3m", "N 300,000", "under 300000", "naira 300k"])("understands price format %s", (phrase) => {
    const result = parseSearch(`Lagos stays under ${phrase}`, now);
    expect(result.maxPrice).toBe(300000);
  });
  it("recognizes this weekend and next Friday using the supplied clock", () => {
    expect(parseSearch("this weekend in Lagos", now)).toMatchObject({ startDate: "2026-12-12", endDate: "2026-12-14" });
    expect(parseSearch("next Friday in Lagos", now)).toMatchObject({ startDate: "2026-12-11", endDate: "2026-12-12" });
  });
  it("recognizes category and amenities", () => {
    expect(parseSearch("SUV with Starlink and gated estate for 3 guests", now)).toMatchObject({
      type: "cars", guests: 3, amenities: ["Starlink", "Gated estate"],
    });
  });
  it("tolerates a one-character typo in common single-word locations", () => {
    expect(parseSearch("2 bed in Lekii", now).location).toBe("Lekki");
  });
  it("does not infer absent filters", () => {
    expect(parseSearch("Find something nice", now)).toMatchObject({ amenities: [], raw: "Find something nice" });
  });
});
