/**
 * What the customer reads when the server says no. One place, because the same
 * refusals turn up on the contact screen and in the code sheet.
 */
type Body = { error?: unknown; waitMs?: unknown; attemptsLeft?: unknown };

function seconds(value: unknown): number {
  return typeof value === "number" ? Math.max(1, Math.ceil(value / 1000)) : 0;
}

export function signInError(body: unknown): string {
  const reason = (body as Body | null)?.error;
  const wait = seconds((body as Body | null)?.waitMs);
  const left = (body as Body | null)?.attemptsLeft;

  switch (reason) {
    case "bad-number":
      return "That number doesn't look right.";
    case "wait":
      return `Wait ${wait} seconds before asking for another code.`;
    case "too-many":
      return "That's a lot of codes. Try again in an hour.";
    case "wrong":
      return typeof left === "number" && left > 0
        ? `Wrong code. ${left} ${left === 1 ? "try" : "tries"} left.`
        : "Wrong code.";
    case "too-many-attempts":
      return "Too many wrong tries. Ask for a new code.";
    case "expired":
      return "That code has expired. Ask for a new one.";
    case "no-code":
    case "used":
      return "Ask for a new code.";
    case "bad-code":
      return "Enter all six digits.";
    case "bad-name":
      return "Enter your name.";
    case "bad-birthday":
      return "That date doesn't look right.";
    case "signed-out":
      return "You've been signed out. Start again.";
    default:
      return "Something went wrong. Try again.";
  }
}

/** A refusal read off a response, or the same line for a dead connection. */
export async function errorFrom(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  return signInError(body);
}

export const OFFLINE = "No connection. Try again.";
