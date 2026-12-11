import { redirect } from "next/navigation";
import { getServerEnv } from "@/config/env";
import { LoginForm } from "@/features/auth/LoginForm";
import { getSession } from "@/server/auth/session";
import { sanitizeNextPath } from "@/shared/validators/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reset?: string }>;
}) {
  const params = await searchParams;
  const env = getServerEnv();
  const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  const nextPath = sanitizeNextPath(params.next, "/");

  if (env.DATABASE_URL) {
    try {
      const session = await getSession();
      if (session) {
        // shortcut: route /motorist, /mechanic, /admin targets to / until Steps 8-10 build those dashboards.
        const destination =
          nextPath.startsWith("/sos") || nextPath.startsWith("/requests/")
            ? nextPath
            : "/";
        redirect(destination);
      }
    } catch {
      // Allow rendering login form cleanly if session lookup fails.
    }
  }

  return (
    <LoginForm
      nextPath={nextPath}
      googleEnabled={googleEnabled}
      resetSuccess={params.reset === "success"}
    />
  );
}
