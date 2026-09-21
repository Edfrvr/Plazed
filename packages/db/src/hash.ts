import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * A sign-in code is six digits: a million possibilities, which a computer works
 * through instantly. So it is stored as an HMAC under a secret that lives in the
 * environment and not in the database. Someone who steals the database still
 * cannot work out a single code.
 */
export function hashCode(code: string): string {
  const secret = process.env.AUTH_CODE_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_CODE_SECRET must be set to at least 32 characters.");
  }
  return createHmac("sha256", secret).update(code).digest("base64url");
}

/**
 * A session token is 32 random bytes, so there is nothing to brute force and a
 * plain SHA-256 is enough. Unlike a password, it is never chosen by a person.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("base64url");
}

/**
 * Comparing with === leaks how much of the value matched through how long the
 * comparison took, which is enough to work a secret out one character at a time.
 */
export function sameHash(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
