import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerEnv } from "@/config/env";
import { RegisterForm } from "@/features/auth/RegisterForm";
import { sanitizeRequestedRole } from "@/server/auth/roles";
import { getSession } from "@/server/auth/session";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Create your ROADIX motorist or workshop account to get verified roadside assistance.",
};

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const env = getServerEnv();
  const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  const initialRole = sanitizeRequestedRole(params.role);

  if (env.DATABASE_URL) {
    try {
      const session = await getSession();
      if (session) {
        // shortcut: redirect signed-in users to /sos until Steps 8-9 build role dashboards.
        redirect("/sos");
      }
    } catch {
      // Render registration cleanly.
    }
  }

  return (
    <RegisterForm
      initialRole={initialRole}
      googleEnabled={googleEnabled}
    />
  );
}
