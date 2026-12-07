import { describe, expect, it } from "vitest";
import {
  getRoleHomePath,
  normalizeRole,
  sanitizeRequestedRole,
} from "@/server/auth/roles";

describe("Auth role guards & anti-escalation helpers", () => {
  it("normalizes valid roles and defaults unknown values to motorist", () => {
    expect(normalizeRole("admin")).toBe("admin");
    expect(normalizeRole("mechanic")).toBe("mechanic");
    expect(normalizeRole("motorist")).toBe("motorist");
    expect(normalizeRole("superuser")).toBe("motorist");
    expect(normalizeRole(undefined)).toBe("motorist");
  });

  it("blocks self-requesting admin role during registration", () => {
    expect(sanitizeRequestedRole("mechanic")).toBe("mechanic");
    expect(sanitizeRequestedRole(" MECHANIC ")).toBe("mechanic");
    expect(sanitizeRequestedRole("motorist")).toBe("motorist");
    expect(sanitizeRequestedRole("admin")).toBe("motorist");
    expect(sanitizeRequestedRole("owner")).toBe("motorist");
  });

  it("maps each role to its workspace home route", () => {
    expect(getRoleHomePath("motorist")).toBe("/motorist");
    expect(getRoleHomePath("mechanic")).toBe("/mechanic");
    expect(getRoleHomePath("admin")).toBe("/admin");
  });
});
