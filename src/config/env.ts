import { z } from "zod";

const optionalTrimmed = z
  .string()
  .trim()
  .transform((value) => (value.length === 0 ? undefined : value))
  .optional();

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
});

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: optionalTrimmed,
  BETTER_AUTH_SECRET: optionalTrimmed,
  BETTER_AUTH_URL: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? undefined : value))
    .pipe(z.url().optional())
    .optional(),
  GOOGLE_CLIENT_ID: optionalTrimmed,
  GOOGLE_CLIENT_SECRET: optionalTrimmed,
  CLOUDINARY_CLOUD_NAME: optionalTrimmed,
  CLOUDINARY_API_KEY: optionalTrimmed,
  CLOUDINARY_API_SECRET: optionalTrimmed,
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parsePublicEnv(source: Record<string, string | undefined>): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: source.NEXT_PUBLIC_APP_URL || undefined,
  });
}

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(source);
}

export function getPublicEnv(): PublicEnv {
  return parsePublicEnv(process.env);
}

export function getServerEnv(): ServerEnv {
  return parseServerEnv(process.env);
}

export function requireEnvVar(key: keyof ServerEnv): string {
  const value = getServerEnv()[key];
  if (!value) {
    throw new Error(
      `Missing required server environment variable: ${key}. Configure it in .env.`,
    );
  }
  return value;
}
