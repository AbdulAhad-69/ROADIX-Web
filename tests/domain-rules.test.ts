import { describe, expect, it } from "vitest";
import {
  canMechanicTransition,
  formatBdt,
  SERVICE_CATEGORIES,
  SETTLEMENT_METHODS,
} from "@/shared/constants/roadix";

describe("ROADIX Step 2 domain constants", () => {
  it("defines all 6 canonical service categories", () => {
    expect(SERVICE_CATEGORIES.map((c) => c.id)).toEqual([
      "battery_electrical",
      "puncture",
      "overheating_engine",
      "fuel",
      "towing",
      "other",
    ]);
  });

  it("enforces the quote approval gate before servicing", () => {
    expect(canMechanicTransition("diagnosing", "servicing")).toBe(false);
    expect(canMechanicTransition("quote_pending", "servicing")).toBe(false);
    expect(canMechanicTransition("quote_approved", "servicing")).toBe(true);
    expect(canMechanicTransition("servicing", "completed")).toBe(true);
  });

  it("includes cash plus future sslcommerz & aamarpay settlement methods", () => {
    expect(SETTLEMENT_METHODS).toEqual(["cash", "sslcommerz", "aamarpay"]);
  });

  it("formats BDT amounts cleanly", () => {
    expect(formatBdt(1500)).toBe("৳1,500");
    expect(formatBdt("925.5")).toBe("৳925.50");
    expect(formatBdt(Number.NaN)).toBe("৳0");
  });
});
