import "server-only";
import { cookies } from "next/headers";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

// Single-owner login: the password's scrypt hash and a signing secret live in environment variables
// (generate both with `npm run admin:password -- "your password"`). The session is a signed, httpOnly cookie.
const COOKIE = "hk_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // one week

export const authConfigured = () =>
  Boolean(process.env.ADMIN_PASSWORD_HASH && (process.env.AUTH_SECRET || "").length >= 32);

function sign(value) {
  return createHmac("sha256", process.env.AUTH_SECRET).update(value).digest("base64url");
}

const safeEqual = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export function checkPassword(password) {
  if (!authConfigured() || typeof password !== "string" || !password) return false;
  const [alg, salt, hex] = process.env.ADMIN_PASSWORD_HASH.split(":");
  if (alg !== "scrypt" || !salt || !hex) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function verify(token) {
  if (!token || !authConfigured()) return false;
  const i = token.lastIndexOf(".");
  if (i < 1) return false;
  const value = token.slice(0, i);
  if (!safeEqual(token.slice(i + 1), sign(value))) return false;
  return Number(value) > Date.now();
}

export async function startSession() {
  const value = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  try {
    return verify((await cookies()).get(COOKIE)?.value);
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Your session has ended. Sign in again.");
}
