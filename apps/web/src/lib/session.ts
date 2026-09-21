import { cookies, headers } from "next/headers";
import { SESSION_COOKIE } from "@plazed/core";
import { accountForToken } from "@plazed/auth";
import type { Account } from "@plazed/db";

/**
 * The cookie side of a session. The rules live in `@plazed/auth` (P2); this file
 * only knows how Next.js hands over cookies and headers.
 */
export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function sessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

/** Who is signed in, or null. */
export async function currentAccount(): Promise<Account | null> {
  const token = await sessionToken();
  return token ? accountForToken(token) : null;
}

/**
 * The address the request came from, for the per-address code limit (O1).
 *
 * Vercel sets `x-forwarded-for` itself, so it can be trusted there. Anywhere a
 * request could reach the app directly it can be typed in, which is why it is
 * only one of three limits and not the one doing the real work.
 */
export async function clientIp(): Promise<string | null> {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return list.get("x-real-ip");
}

export async function userAgent(): Promise<string | null> {
  return (await headers()).get("user-agent");
}

/** Reads a JSON body without letting a broken one throw. */
export async function jsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const parsed: unknown = await request.json();
    return typeof parsed === "object" && parsed !== null
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export function text(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  return typeof value === "string" ? value : "";
}
