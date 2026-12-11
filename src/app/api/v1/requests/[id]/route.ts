import type { NextRequest } from "next/server";
import { requireSession } from "@/server/auth/session";
import { handleRouteError, ok } from "@/server/http/response";
import { getRequestDetail } from "@/server/services/requests.service";
import { uuidParamSchema } from "@/shared/validators/requests";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const requestId = uuidParamSchema.parse(id);
    const detail = await getRequestDetail(requestId, {
      id: session.user.id,
      role: session.user.role,
    });
    return ok({ request: detail });
  } catch (error) {
    return handleRouteError(error);
  }
}
