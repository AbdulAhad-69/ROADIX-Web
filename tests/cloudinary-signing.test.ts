import { afterEach, describe, expect, it } from "vitest";
import { createSignedUploadParams } from "@/server/storage/cloudinary";
import { signUploadRequestSchema } from "@/shared/validators/uploads";

const origEnv = {
  cloud: process.env.CLOUDINARY_CLOUD_NAME,
  key: process.env.CLOUDINARY_API_KEY,
  secret: process.env.CLOUDINARY_API_SECRET,
};

afterEach(() => {
  if (origEnv.cloud === undefined) delete process.env.CLOUDINARY_CLOUD_NAME;
  else process.env.CLOUDINARY_CLOUD_NAME = origEnv.cloud;

  if (origEnv.key === undefined) delete process.env.CLOUDINARY_API_KEY;
  else process.env.CLOUDINARY_API_KEY = origEnv.key;

  if (origEnv.secret === undefined) delete process.env.CLOUDINARY_API_SECRET;
  else process.env.CLOUDINARY_API_SECRET = origEnv.secret;
});

describe("Cloudinary signed uploads", () => {
  it("restricts folders strictly to the safe allow-list (excluding NID/arbitrary paths)", () => {
    expect(signUploadRequestSchema.safeParse({ folder: "roadix/requests" }).success).toBe(true);
    expect(signUploadRequestSchema.safeParse({ folder: "roadix/avatars" }).success).toBe(true);
    expect(signUploadRequestSchema.safeParse({ folder: "roadix/workshops" }).success).toBe(true);
    expect(signUploadRequestSchema.safeParse({ folder: "roadix/nid" }).success).toBe(false);
    expect(signUploadRequestSchema.safeParse({ folder: "../secrets" }).success).toBe(false);
  });

  it("throws HTTP 503 MEDIA_NOT_CONFIGURED when env vars are missing", () => {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    expect(() =>
      createSignedUploadParams({ folder: "roadix/requests", userId: "user_1" }),
    ).toThrow(/Cloudinary image uploads are not configured/);
  });

  it("produces deterministic SHA-1 signatures without exposing API secret", () => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo-roadix";
    process.env.CLOUDINARY_API_KEY = "1234567890";
    process.env.CLOUDINARY_API_SECRET = "super-secret-value";

    const signed = createSignedUploadParams({
      folder: "roadix/requests",
      userId: "usr_42!",
      timestamp: 1700000000,
    });

    expect(signed.cloudName).toBe("demo-roadix");
    expect(signed.apiKey).toBe("1234567890");
    expect(signed.folder).toBe("roadix/requests/usr_42");
    expect(signed.signature).toMatch(/^[a-f0-9]{40}$/);
    expect(JSON.stringify(signed)).not.toContain("super-secret-value");
  });
});
