import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createRequestSchema } from "@/shared/validators/requests";

function parseStep2Payload(overrides: Record<string, unknown> = {}) {
  return createRequestSchema.safeParse({
    categoryId: "battery_electrical",
    vehicleType: "passenger_car",
    vehicleId: null,
    locationDescription: "Gulshan Avenue near Circle 2, Dhaka",
    landmarkNotes: undefined,
    issueNotes: undefined,
    latitude: 23.8103,
    longitude: 90.4125,
    photos: [],
    ...overrides,
  });
}

describe("SOS Step-2 validation regression (Zod v4 refinement safety)", () => {
  it("validates Step-2 location fields with Step-1 defaults without throwing", () => {
    expect(() => parseStep2Payload()).not.toThrow();
    expect(parseStep2Payload().success).toBe(true);

    const shortLocation = parseStep2Payload({ locationDescription: "Rd" });
    expect(shortLocation.success).toBe(false);
    if (!shortLocation.success) {
      expect(shortLocation.error.issues.some((i) => i.path[0] === "locationDescription")).toBe(
        true,
      );
    }

    const longLandmark = parseStep2Payload({ landmarkNotes: "x".repeat(201) });
    expect(longLandmark.success).toBe(false);
    if (!longLandmark.success) {
      expect(longLandmark.error.issues.some((i) => i.path[0] === "landmarkNotes")).toBe(true);
    }

    const unpairedLat = parseStep2Payload({ latitude: 23.81, longitude: null });
    expect(unpairedLat.success).toBe(false);
    if (!unpairedLat.success) {
      expect(unpairedLat.error.issues.some((i) => i.path[0] === "latitude")).toBe(true);
    }
  });

  it("does not call .pick() or .omit() on refined schemas inside SosIntakeForm", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/features/sos/SosIntakeForm.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/createRequestSchema\s*\.\s*(pick|omit)\s*\(/);
  });
});
