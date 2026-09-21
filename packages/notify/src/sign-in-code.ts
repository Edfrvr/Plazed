import { CODE_LIFETIME_MS } from "@plazed/core";

/**
 * The words that reach the phone.
 *
 * The code comes first on purpose. Both iPhone and Android offer to fill a code
 * in automatically by reading the message, and both find it most reliably near
 * the start next to a word like "code". Putting "Your Plazed code is" first
 * pushes the digits past where the notification preview ends on a small phone.
 *
 * It is one sentence per idea and 69 characters, which matters: a message over
 * 160 characters is charged as two, so a longer greeting would double the cost
 * of every sign-in in the country.
 */
export function signInCodeMessage(code: string): string {
  const minutes = Math.round(CODE_LIFETIME_MS / 60_000);
  return `${code} is your Plazed code. It expires in ${minutes} minutes. Never share it.`;
}
