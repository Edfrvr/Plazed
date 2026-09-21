/**
 * A signed-in phone holds one long-lived token in a cookie. O1 asks for people
 * to stay signed in for months, because every code that does not have to be
 * sent is money not spent and a step the customer does not take.
 */
export const SESSION_COOKIE = "plazed_session";

export const SESSION_LIFETIME_MS = 180 * 24 * 60 * 60 * 1000;

/**
 * 32 random bytes. The token is long enough that guessing it is hopeless, which
 * is why only a plain SHA-256 of it is stored rather than a slow password hash:
 * there is nothing here to brute force.
 */
export function newSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("base64url");
}
