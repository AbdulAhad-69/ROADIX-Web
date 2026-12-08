import { v2 as cloudinary } from "cloudinary";
import { getServerEnv } from "@/config/env";
import { AppError } from "@/server/http/errors";
import type {
  SignedUploadParams,
  UploadFolder,
} from "@/shared/validators/uploads";

function getCloudinaryCredentials() {
  const env = getServerEnv();
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    return null;
  }

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
  };
}

export function isCloudinaryConfigured(): boolean {
  return getCloudinaryCredentials() !== null;
}

/**
 * Generates short-lived server-signed parameters for direct browser-to-Cloudinary
 * uploads. `CLOUDINARY_API_SECRET` never leaves the server.
 */
export function createSignedUploadParams(params: {
  folder: UploadFolder;
  userId: string;
  timestamp?: number;
}): SignedUploadParams {
  const creds = getCloudinaryCredentials();
  if (!creds) {
    throw new AppError(
      503,
      "MEDIA_NOT_CONFIGURED",
      "Cloudinary image uploads are not configured yet. Add CLOUDINARY_* keys to .env.",
    );
  }

  // Scope uploads per user so no user can overwrite another user's assets.
  const safeUserSegment = params.userId.replace(/[^a-zA-Z0-9_-]/g, "");
  const scopedFolder = `${params.folder}/${safeUserSegment}`;
  const timestamp = params.timestamp ?? Math.floor(Date.now() / 1000);
  const allowedFormats = "jpg,jpeg,png,webp";

  const signature = cloudinary.utils.api_sign_request(
    {
      allowed_formats: allowedFormats,
      folder: scopedFolder,
      timestamp,
    },
    creds.apiSecret,
  );

  return {
    cloudName: creds.cloudName,
    apiKey: creds.apiKey,
    timestamp,
    signature,
    folder: scopedFolder,
    allowedFormats,
    uploadUrl: `https://api.cloudinary.com/v1_1/${creds.cloudName}/image/upload`,
  };
}

export async function deleteCloudinaryAsset(publicId: string): Promise<void> {
  const creds = getCloudinaryCredentials();
  if (!creds) return;

  cloudinary.config({
    cloud_name: creds.cloudName,
    api_key: creds.apiKey,
    api_secret: creds.apiSecret,
    secure: true,
  });

  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}
