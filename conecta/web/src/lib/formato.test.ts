import { expect, it } from "vitest";
import { fmtData, hojeISO, somarDias } from "./formato";
it("datas em português e hoje em São Paulo", () => {
  expect(fmtData("2026-12-17")).toBe("17/12/2026");
  expect(hojeISO(new Date("2026-12-18T01:30:00Z"))).toBe("2026-12-17");
  expect(somarDias("2026-12-30", 3)).toBe("2027-01-02");
});
