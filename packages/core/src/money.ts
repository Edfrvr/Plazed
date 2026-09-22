/**
 * Money is always an integer in the currency's smallest unit (D7).
 *
 * The type lives here rather than in the web app because the database produces
 * it and the phone app will consume it. Formatting stays in the web app, since
 * that is a screen concern; this is the shape everything agrees on.
 */
export type CurrencyCode = "GHS" | "NGN" | "XOF";

export type Money = {
  amount: number;
  currency: CurrencyCode;
};

export const MINOR_UNIT_DIGITS: Record<CurrencyCode, number> = {
  GHS: 2,
  NGN: 2,
  XOF: 0,
};

/** Whether a string off a database row is a currency we actually handle. */
export function isCurrencyCode(value: string): value is CurrencyCode {
  return value === "GHS" || value === "NGN" || value === "XOF";
}
