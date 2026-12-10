import { describe, expect, it } from "vitest";
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  sanitizeNextPath,
} from "@/shared/validators/auth";

describe("Auth validators & safe redirect helper", () => {
  it("allows safe internal paths and blocks open redirects", () => {
    expect(sanitizeNextPath("/sos?category=towing")).toBe("/sos?category=towing");
    expect(sanitizeNextPath("/motorist")).toBe("/motorist");
    expect(sanitizeNextPath("https://evil.example/phish")).toBe("/");
    expect(sanitizeNextPath("//evil.example")).toBe("/");
    expect(sanitizeNextPath("/\\evil.example")).toBe("/");
    expect(sanitizeNextPath("javascript:alert(1)")).toBe("/");
    expect(sanitizeNextPath(undefined, "/motorist")).toBe("/motorist");
  });

  it("validates login credentials", () => {
    expect(
      loginSchema.safeParse({ email: "driver@roadix.bd", password: "password123" })
        .success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "short" }).success,
    ).toBe(false);
  });

  it("enforces matching passwords and disallows admin requestedRole on signup", () => {
    expect(
      registerSchema.safeParse({
        name: "Tanvir Ahmed",
        email: "tanvir@roadix.bd",
        phone: "01711000000",
        requestedRole: "mechanic",
        password: "Password123!",
        confirmPassword: "Password123!",
      }).success,
    ).toBe(true);

    const mismatch = registerSchema.safeParse({
      name: "Tanvir Ahmed",
      email: "tanvir@roadix.bd",
      requestedRole: "motorist",
      password: "Password123!",
      confirmPassword: "DifferentPassword!",
    });
    expect(mismatch.success).toBe(false);

    const adminAttempt = registerSchema.safeParse({
      name: "Attacker",
      email: "attacker@roadix.bd",
      requestedRole: "admin",
      password: "Password123!",
      confirmPassword: "Password123!",
    });
    expect(adminAttempt.success).toBe(false);
  });

  it("requires matching passwords on reset", () => {
    expect(
      resetPasswordSchema.safeParse({
        newPassword: "NewPassword123!",
        confirmPassword: "NewPassword123!",
      }).success,
    ).toBe(true);
    expect(
      resetPasswordSchema.safeParse({
        newPassword: "NewPassword123!",
        confirmPassword: "Mismatch123!",
      }).success,
    ).toBe(false);
  });
});
