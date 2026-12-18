import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// Общий файл входа в систему. Его используют обе стороны.
export type Role = "CUSTOMER" | "CARRIER" | "ADMIN";
export type Session = { userId: string; role: Role };

const COOKIE = "dcargo_session";

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("Нет AUTH_SECRET в .env");
  return new TextEncoder().encode(s);
}

export async function createSession(s: Session) {
  const token = await new SignJWT({ ...s })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { userId: payload.userId as string, role: payload.role as Role };
  } catch {
    return null;
  }
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export const SESSION_COOKIE = COOKIE;
