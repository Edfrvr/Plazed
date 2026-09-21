/**
 * The rules for the six-digit code, with no sending and no storing in them, so
 * they can be read and tested on their own. How the code reaches the phone is
 * O1 (WhatsApp first, SMS as the fallback); who skips it is D18.
 *
 * The limits exist from the first day on purpose. A sign-in code costs real
 * money to send, so a robot asking for thousands of them is not just noise, it
 * is a bill. O1 asks for limits per number, per device and per address.
 */
export const CODE_LENGTH = 6;

/** Long enough to read a message and type it, short enough to be useless later. */
export const CODE_LIFETIME_MS = 10 * 60 * 1000;

/** Wrong guesses allowed before the code is dead and a new one is needed. */
export const MAX_CODE_ATTEMPTS = 5;

/** How long "Resend" stays quiet, so one tap cannot send five messages. */
export const RESEND_WAIT_MS = 60 * 1000;

/** Codes one number may ask for in an hour. */
export const MAX_CODES_PER_HOUR = 5;

/** Codes one internet address may ask for in an hour, across all numbers. */
export const MAX_CODES_PER_HOUR_PER_IP = 20;

/**
 * 250 is the largest multiple of 10 below 256. A byte at or above it is thrown
 * away and redrawn, because keeping it would make 0 to 5 turn up more often
 * than 6 to 9, and a guessable code is a way into somebody's account.
 */
const CEILING = 250;

export function newCode(): string {
  const bytes = new Uint8Array(CODE_LENGTH);
  let code = "";
  while (code.length < CODE_LENGTH) {
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte >= CEILING) continue;
      code += byte % 10;
      if (code.length === CODE_LENGTH) break;
    }
  }
  return code;
}

export function isCode(value: string): boolean {
  // Checked by length and digits rather than a built regular expression: a
  // backslash inside a template literal is not the escape it looks like, and
  // `^\d{6}$` quietly becomes `^d{6}$`, which matches nothing.
  return value.length === CODE_LENGTH && /^[0-9]+$/.test(value);
}
