import { describe, expect, it } from "vitest";
import {
  createRequestSchema,
  isServiceCategoryId,
  uuidParamSchema,
} from "@/shared/validators/requests";

describe("SOS request validators", () => {
  it("accepts minimal manual-address payload without pin or photos", () => {
    const parsed = createRequestSchema.safeParse({
      categoryId: "battery_electrical",
      vehicleType: "passenger_car",
      locationDescription: "Gulshan Avenue near Circle 2, Dhaka",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.photos).toEqual([]);
      expect(parsed.data.landmarkNotes).toBeUndefined();
      expect(parsed.data.issueNotes).toBeUndefined();
    }
  });

  it("accepts full payload with Dhaka coordinates and up to 3 Cloudinary photos", () => {
    const parsed = createRequestSchema.safeParse({
      categoryId: "towing",
      vehicleType: "light_commercial_vehicle",
      vehicleId: "550e8400-e29b-41d4-a716-446655440000",
      locationDescription: "Kuril Flyover Approach Road, Dhaka",
      landmarkNotes: "Opposite Bashundhara Gate",
      issueNotes: "Rear axle locked after sudden stall.",
      latitude: 23.8223,
      longitude: 90.4229,
      photos: [
        {
          publicId: "roadix/requests/photo1",
          secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/roadix/requests/photo1.jpg",
        },
        {
          publicId: "roadix/requests/photo2",
          secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/roadix/requests/photo2.jpg",
        },
        {
          publicId: "roadix/requests/photo3",
          secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/roadix/requests/photo3.jpg",
        },
      ],
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects invalid category, partial coordinates, >3 photos, and untrusted photo origins", () => {
    expect(
      createRequestSchema.safeParse({
        categoryId: "unknown_cat",
        vehicleType: "passenger_car",
        locationDescription: "Banani Road 11, Dhaka",
      }).success,
    ).toBe(false);

    expect(
      createRequestSchema.safeParse({
        categoryId: "puncture",
        vehicleType: "motorcycle",
        locationDescription: "Banani Road 11, Dhaka",
        latitude: 23.79,
      }).success,
    ).toBe(false);

    const photo = {
      publicId: "roadix/requests/p",
      secureUrl: "https://res.cloudinary.com/demo/image/upload/v1/roadix/requests/p.jpg",
    };
    expect(
      createRequestSchema.safeParse({
        categoryId: "fuel",
        vehicleType: "passenger_car",
        locationDescription: "Dhanmondi 27, Dhaka",
        photos: [photo, photo, photo, photo],
      }).success,
    ).toBe(false);

    expect(
      createRequestSchema.safeParse({
        categoryId: "other",
        vehicleType: "passenger_car",
        locationDescription: "Dhanmondi 27, Dhaka",
        photos: [
          {
            publicId: "roadix/requests/p",
            secureUrl: "https://evil.example.com/p.jpg",
          },
        ],
      }).success,
    ).toBe(false);

    expect(
      createRequestSchema.safeParse({
        categoryId: "other",
        vehicleType: "passenger_car",
        locationDescription: "Dhanmondi 27, Dhaka",
        photos: [
          {
            publicId: "roadix/workshops/wrong-folder",
            secureUrl:
              "https://res.cloudinary.com/demo/image/upload/v1/roadix/workshops/wrong-folder.jpg",
          },
        ],
      }).success,
    ).toBe(false);
  });

  it("validates UUID params and category ID type guard", () => {
    expect(uuidParamSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success).toBe(
      true,
    );
    expect(uuidParamSchema.safeParse("not-a-uuid").success).toBe(false);
    expect(isServiceCategoryId("towing")).toBe(true);
    expect(isServiceCategoryId("invalid")).toBe(false);
    expect(isServiceCategoryId(undefined)).toBe(false);
  });
});
