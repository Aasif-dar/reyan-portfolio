import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Single-password admin. ADMIN_PASSWORD unlocks /admin; the session is a
 * signed cookie "expiry.hmac" (no server-side store). ADMIN_SECRET is the
 * signing key; without it the key is derived from the password, so changing
 * the password signs everyone out.
 */

const COOKIE = "admin_session";
const MAX_AGE = 7 * 24 * 60 * 60; // seconds

export const hasAdminPassword = () => Boolean(process.env.ADMIN_PASSWORD);

function signingKey(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return process.env.ADMIN_SECRET || createHash("sha256").update(`admin-session:${password}`).digest("hex");
}

/** Constant-time string compare (hashing first makes the lengths equal). */
function safeEqual(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

const sign = (key: string, expiry: string) => createHmac("sha256", key).update(expiry).digest("base64url");

/** Checks the password and starts a session. Returns false when it's wrong or none is set. */
export async function login(password: string): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  const key = signingKey();
  if (!expected || !key || !safeEqual(password, expected)) return false;

  const expiry = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${expiry}.${sign(key, expiry)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return true;
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const key = signingKey();
  const value = (await cookies()).get(COOKIE)?.value;
  if (!key || !value) return false;
  const [expiry, signature] = value.split(".");
  if (!expiry || !signature || !/^\d+$/.test(expiry)) return false;
  // Reading the clock is request-time work: tell Next.js, or the admin page fails its prerender check.
  await io();
  if (Number(expiry) * 1000 < Date.now()) return false;
  return safeEqual(signature, sign(key, expiry));
}

/** Sends anyone who isn't signed in to the login page. Call it in every admin action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
