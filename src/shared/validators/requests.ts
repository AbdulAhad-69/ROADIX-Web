import { z } from "zod";
import {
  SERVICE_CATEGORIES,
  VEHICLE_TYPES,
  type ServiceCategoryId,
  type VehicleType,
} from "@/shared/constants/roadix";

const CATEGORY_IDS = SERVICE_CATEGORIES.map((c) => c.id) as [
  ServiceCategoryId,
  ...ServiceCategoryId[],
];

const VEHICLE_TYPE_IDS = VEHICLE_TYPES.map((v) => v.id) as [
  VehicleType,
  ...VehicleType[],
];

export const uuidParamSchema = z.uuid("Invalid request ID.");

export const uploadedRequestPhotoSchema = z.object({
  publicId: z
    .string()
    .trim()
    .min(1, "Photo publicId is required.")
    .max(240, "Photo publicId is too long.")
    .refine(
      (id) => id.startsWith("roadix/requests/"),
      "Photo must belong to the roadix/requests upload folder.",
    ),
  secureUrl: z
    .url("Photo secureUrl must be a valid URL.")
    .refine(
      (url) => url.startsWith("https://res.cloudinary.com/"),
      "Photo URL must be hosted on Cloudinary.",
    ),
});

export const createRequestSchema = z
  .object({
    categoryId: z.enum(CATEGORY_IDS, "Select a valid breakdown category."),
    vehicleType: z.enum(VEHICLE_TYPE_IDS, "Select a valid vehicle class."),
    vehicleId: z.uuid("Invalid vehicle ID.").optional().nullable(),
    locationDescription: z
      .string()
      .trim()
      .min(5, "Enter at least 5 characters describing your location or road.")
      .max(300, "Location description must be 300 characters or fewer."),
    landmarkNotes: z
      .string()
      .trim()
      .max(200, "Landmark notes must be 200 characters or fewer.")
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    issueNotes: z
      .string()
      .trim()
      .max(1000, "Issue notes must be 1000 characters or fewer.")
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    latitude: z
      .number()
      .min(-90, "Latitude must be between -90 and 90.")
      .max(90, "Latitude must be between -90 and 90.")
      .optional()
      .nullable(),
    longitude: z
      .number()
      .min(-180, "Longitude must be between -180 and 180.")
      .max(180, "Longitude must be between -180 and 180.")
      .optional()
      .nullable(),
    photos: z
      .array(uploadedRequestPhotoSchema)
      .max(3, "Attach at most 3 photos.")
      .default([]),
  })
  .refine(
    (data) =>
      (data.latitude == null && data.longitude == null) ||
      (data.latitude != null && data.longitude != null),
    {
      message: "Latitude and longitude must both be provided when pinning a location.",
      path: ["latitude"],
    },
  );

export function isServiceCategoryId(
  value: string | undefined,
): value is ServiceCategoryId {
  return typeof value === "string" && (CATEGORY_IDS as readonly string[]).includes(value);
}

export type UploadedRequestPhoto = z.infer<typeof uploadedRequestPhotoSchema>;
export type CreateRequestInput = z.infer<typeof createRequestSchema>;
