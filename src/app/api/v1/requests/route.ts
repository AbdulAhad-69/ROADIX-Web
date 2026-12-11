import type { NextRequest } from "next/server";
import { requireSession } from "@/server/auth/session";
import { BadRequestError } from "@/server/http/errors";
import { created, handleRouteError, ok } from "@/server/http/response";
import {
  createServiceRequest,
  listMotoristRequests,
} from "@/server/services/requests.service";
import { createRequestSchema } from "@/shared/validators/requests";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireSession();
    const requests = await listMotoristRequests(session.user.id);
    return ok({ requests });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession();
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new BadRequestError("Invalid JSON request body.");
    }
    const input = createRequestSchema.parse(body);
    const createdRequest = await createServiceRequest(session.user.id, input);
    return created({ request: createdRequest });
  } catch (error) {
    return handleRouteError(error);
  }
}
