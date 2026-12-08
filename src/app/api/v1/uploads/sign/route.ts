import type { NextRequest } from "next/server";
import { requireSession } from "@/server/auth/session";
import { handleRouteError, ok } from "@/server/http/response";
import { createSignedUploadParams } from "@/server/storage/cloudinary";
import { signUploadRequestSchema } from "@/shared/validators/uploads";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession();
    const { folder } = signUploadRequestSchema.parse(await request.json());
    const signed = createSignedUploadParams({
      folder,
      userId: session.user.id,
    });
    return ok(signed);
  } catch (error) {
    return handleRouteError(error);
  }
}
