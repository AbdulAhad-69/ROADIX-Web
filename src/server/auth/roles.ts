import type { UserRole } from "@/shared/constants/roadix";

export function normalizeRole(value: unknown): UserRole {
  if (value === "admin" || value === "mechanic" || value === "motorist") {
    return value;
  }
  return "motorist";
}

/**
 * Only 'motorist' or 'mechanic' can ever be requested at signup.
 * Any attempt to request 'admin' or an unknown value is coerced to 'motorist'.
 */
export function sanitizeRequestedRole(value: unknown): "motorist" | "mechanic" {
  if (typeof value === "string" && value.trim().toLowerCase() === "mechanic") {
    return "mechanic";
  }
  return "motorist";
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "mechanic":
      return "/mechanic";
    default:
      return "/motorist";
  }
}
