import { getServerEnv } from "@/config/env";
import { checkDatabaseHealth } from "@/server/db";
import { handleRouteError, ok } from "@/server/http/response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const env = getServerEnv();
    const database = await checkDatabaseHealth();
    const isHealthy = database.status !== "error";

    return ok(
      {
        status: isHealthy ? "ok" : "degraded",
        service: "roadix-web",
        environment: env.NODE_ENV,
        database,
        timestamp: new Date().toISOString(),
      },
      isHealthy ? 200 : 503,
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
