// Money is always an integer in the currency's smallest unit (decision D7).
export type CurrencyCode = "GHS" | "NGN" | "XOF";

export type Money = {
  amount: number;
  currency: CurrencyCode;
};

const MINOR_UNIT_DIGITS: Record<CurrencyCode, number> = {
  GHS: 2,
  NGN: 2,
  XOF: 0,
};

const formatters = new Map<string, Intl.NumberFormat>();

function formatterFor(currency: CurrencyCode, fractionDigits: number) {
  const key = `${currency}:${fractionDigits}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    formatters.set(key, formatter);
  }
  return formatter;
}

/** GH₵16 for whole amounts, GH₵16.50 otherwise. */
export function formatMoney({ amount, currency }: Money) {
  const digits = MINOR_UNIT_DIGITS[currency];
  const divisor = 10 ** digits;
  const fractionDigits = amount % divisor === 0 ? 0 : digits;
  return formatterFor(currency, fractionDigits).format(amount / divisor);
}
