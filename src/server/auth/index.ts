import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getPublicEnv, getServerEnv, requireEnvVar } from "@/config/env";
import { getDb } from "@/server/db";
import { accounts, sessions, users, verifications } from "@/server/db/schema";
import { sanitizeRequestedRole } from "./roles";

function buildTrustedOrigins(baseURL: string, publicAppUrl: string): string[] {
  const origins = new Set<string>([baseURL, publicAppUrl]);
  try {
    const parsed = new URL(baseURL);
    if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
      const portPart = parsed.port ? `:${parsed.port}` : "";
      origins.add(`${parsed.protocol}//localhost${portPart}`);
      origins.add(`${parsed.protocol}//127.0.0.1${portPart}`);
    }
  } catch {
    // Ignore invalid URL; Zod already validates baseURL.
  }
  return Array.from(origins);
}

function createAuth() {
  const serverEnv = getServerEnv();
  const publicEnv = getPublicEnv();
  const baseURL = serverEnv.BETTER_AUTH_URL ?? publicEnv.NEXT_PUBLIC_APP_URL;

  const googleEnabled = Boolean(
    serverEnv.GOOGLE_CLIENT_ID && serverEnv.GOOGLE_CLIENT_SECRET,
  );

  return betterAuth({
    baseURL,
    trustedOrigins: buildTrustedOrigins(baseURL, publicEnv.NEXT_PUBLIC_APP_URL),
    basePath: "/api/v1/auth",
    secret: requireEnvVar("BETTER_AUTH_SECRET"),
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: {
        user: users,
        session: sessions,
        account: accounts,
        verification: verifications,
      },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      async sendResetPassword({ user, url }) {
        // shortcut: logs reset link in local dev until transactional SMTP provider is configured.
        if (serverEnv.NODE_ENV !== "production") {
          console.info(`[ROADIX_DEV_PASSWORD_RESET] ${user.email} -> ${url}`);
        }
      },
    },
    ...(googleEnabled
      ? {
          socialProviders: {
            google: {
              clientId: serverEnv.GOOGLE_CLIENT_ID!,
              clientSecret: serverEnv.GOOGLE_CLIENT_SECRET!,
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "motorist",
          input: false, // Prevents self-granting admin or mechanic privileges
        },
        requestedRole: {
          type: "string",
          required: false,
          defaultValue: "motorist",
          input: true,
        },
        phone: {
          type: "string",
          required: false,
          input: true,
        },
        imagePublicId: {
          type: "string",
          required: false,
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: {
              ...user,
              role: "motorist",
              requestedRole: sanitizeRequestedRole(user.requestedRole),
            },
          }),
        },
      },
    },
    plugins: [nextCookies()],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as {
  __roadixAuth?: AuthInstance;
};

export function getAuth(): AuthInstance {
  if (!globalForAuth.__roadixAuth) {
    globalForAuth.__roadixAuth = createAuth();
  }
  return globalForAuth.__roadixAuth;
}
