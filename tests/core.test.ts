import { describe, it, expect } from "vitest";
import { search } from "../lib/search";
import { LISTINGS } from "../lib/data";
import { TRANSITIONS } from "../lib/transitions";

describe("search", () => {
  it("matches destination names inside area labels and ranks within budget", () => {
    const r = search(LISTINGS, { category: "stays", destination: "Lagos", budget: 200000 });
    expect(r.matches.map((l) => l.id)).toEqual(["demo-stay-01", "demo-stay-04"]);
  });
  it("keeps over-budget options separate from matches", () => {
    const r = search(LISTINGS, { category: "stays", destination: "Lagos", budget: 250000 });
    expect(r.matches.map((l) => l.id)).toEqual(["demo-stay-02", "demo-stay-01", "demo-stay-04"]);
    expect(r.alternatives.map((l) => l.id)).toEqual(["demo-stay-03"]);
  });
  it("returns nothing when no option fits, so the concierge fallback shows", () => {
    const r = search(LISTINGS, { category: "stays", destination: "Abuja", budget: 100000 });
    expect(r.matches.length + r.alternatives.length).toBe(0);
  });
  it("respects guest capacity", () => {
    expect(search(LISTINGS, { category: "stays", destination: "Lagos", guests: 5 }).matches.map((l) => l.id)).toEqual(["demo-stay-03"]);
  });
});
describe("booking status flow", () => {
  it("cannot jump from REQUESTED to CONFIRMED", () => expect(TRANSITIONS.REQUESTED).not.toContain("CONFIRMED"));
  it("only reaches CONFIRMED after PAID", () => {
    const into = Object.entries(TRANSITIONS).filter(([, to]) => to.includes("CONFIRMED")).map(([from]) => from);
    expect(into).toEqual(["PAID"]);
  });
  it("terminal states have no exits", () => ["DECLINED", "CANCELLED", "COMPLETED"].forEach((s) => expect(TRANSITIONS[s as keyof typeof TRANSITIONS]).toEqual([])));
});
