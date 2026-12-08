import { z } from "zod";

// Sensitive NID / identity documents are explicitly excluded from this allow-list.
export const ALLOWED_UPLOAD_FOLDERS = [
  "roadix/requests",
  "roadix/avatars",
  "roadix/workshops",
] as const;

export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const signUploadRequestSchema = z.object({
  folder: z.enum(ALLOWED_UPLOAD_FOLDERS),
});

export interface UploadedImage {
  publicId: string;
  secureUrl: string;
}

export interface SignedUploadParams {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
  uploadUrl: string;
}
