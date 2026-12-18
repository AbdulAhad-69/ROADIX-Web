import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerEnv } from "@/config/env";
import { LoginForm } from "@/features/auth/LoginForm";
import { getSession } from "@/server/auth/session";
import { sanitizeNextPath } from "@/shared/validators/auth";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your ROADIX account to request roadside help and view repair quotes.",
};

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
        // shortcut: route signed-in users to /sos by default until Steps 8-10 build /motorist, /mechanic, and /admin.
        const destination =
          nextPath.startsWith("/sos") || nextPath.startsWith("/requests/")
            ? nextPath
            : "/sos";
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
