import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { parsePublicEnv, parseServerEnv } from "@/config/env";
import { checkDatabaseHealth, getDb } from "@/server/db";
import { BadRequestError, NotFoundError } from "@/server/http/errors";
import { handleRouteError, ok } from "@/server/http/response";

const originalDatabaseUrl = process.env.DATABASE_URL;

afterEach(() => {
  if (originalDatabaseUrl === undefined) {
    delete process.env.DATABASE_URL;
  } else {
    process.env.DATABASE_URL = originalDatabaseUrl;
  }
});

describe("Step 1 foundation", () => {
  it("parses env defaults and treats blank optional vars as undefined", () => {
    expect(parsePublicEnv({}).NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    const server = parseServerEnv({ NODE_ENV: "test", DATABASE_URL: "   " });
    expect(server.DATABASE_URL).toBeUndefined();
  });

  it("wraps success JSON and maps Zod/AppError/unknown errors safely", async () => {
    const success = ok({ ready: true });
    expect(success.status).toBe(200);
    expect(await success.json()).toEqual({ ok: true, data: { ready: true } });

    const parsed = z.object({ email: z.email() }).safeParse({ email: "bad" });
    if (!parsed.success) {
      const res = handleRouteError(parsed.error);
      expect(res.status).toBe(400);
      expect((await res.json()).error.code).toBe("VALIDATION_ERROR");
    }

    const notFound = handleRouteError(new NotFoundError("Missing"));
    expect(notFound.status).toBe(404);

    const badReq = handleRouteError(new BadRequestError("Bad input"));
    expect(badReq.status).toBe(400);

    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const internal = handleRouteError(new Error("postgresql://secret@db"));
    spy.mockRestore();
    expect(internal.status).toBe(500);
    expect((await internal.json()).error.message).not.toContain("secret");
  });

  it("reports not_configured when DATABASE_URL is absent", async () => {
    delete process.env.DATABASE_URL;
    await expect(checkDatabaseHealth()).resolves.toEqual({
      status: "not_configured",
    });
    expect(() => getDb()).toThrow(/DATABASE_URL/);
  });
});
