import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { AdminRole } from "@/types";

export const ADMIN_SESSION_COOKIE = "parkhi_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface AdminSessionPayload {
  userId: string;
  name: string;
  email: string;
  role: AdminRole;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.ADMIN_JWT_SECRET?.trim() || process.env.AUTH_SECRET?.trim();

  if (
    !secret ||
    secret === "replace-with-a-strong-32-char-secret-key" ||
    secret.length < 16
  ) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "ADMIN_JWT_SECRET must be set to a strong secret (>= 16 chars) in production."
      );
    }
    return new TextEncoder().encode(
      "parkhi-led-local-dev-only-secret-change-in-prod"
    );
  }

  return new TextEncoder().encode(secret);
}

export async function signAdminToken(
  payload: AdminSessionPayload
): Promise<string> {
  const key = getSecretKey();
  return new SignJWT({
    userId: payload.userId,
    name: payload.name,
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key);
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const key = getSecretKey();
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    const validRoles: AdminRole[] = ["superadmin", "admin", "editor"];
    if (!validRoles.includes(payload.role as AdminRole)) {
      return null;
    }

    return {
      userId: payload.userId,
      name: payload.name,
      email: payload.email,
      role: payload.role as AdminRole,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export function canManageAdminDeletions(role: AdminRole): boolean {
  return role === "superadmin" || role === "admin";
}

export function getSessionCookieOptions() {
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
