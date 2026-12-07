import { headers } from "next/headers";
import { getAuth } from "./index";
import { normalizeRole } from "./roles";
import { ForbiddenError, UnauthorizedError } from "@/server/http/errors";
import type { UserRole } from "@/shared/constants/roadix";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  requestedRole: UserRole;
  phone: string | null;
  image: string | null;
}

export interface ActiveSession {
  sessionId: string;
  user: AuthenticatedUser;
}

export async function getSession(): Promise<ActiveSession | null> {
  const reqHeaders = await headers();
  const result = await getAuth().api.getSession({ headers: reqHeaders });
  if (!result?.user || !result?.session) {
    return null;
  }

  const rawUser = result.user as Record<string, unknown>;
  return {
    sessionId: result.session.id,
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      role: normalizeRole(rawUser.role),
      requestedRole: normalizeRole(rawUser.requestedRole),
      phone: typeof rawUser.phone === "string" ? rawUser.phone : null,
      image: result.user.image ?? null,
    },
  };
}

export async function requireSession(): Promise<ActiveSession> {
  const session = await getSession();
  if (!session) {
    throw new UnauthorizedError("Please sign in to continue.");
  }
  return session;
}

export async function requireRole(
  allowedRoles: readonly UserRole[],
): Promise<ActiveSession> {
  const session = await requireSession();
  if (!allowedRoles.includes(session.user.role)) {
    throw new ForbiddenError("You do not have permission to access this resource.");
  }
  return session;
}
