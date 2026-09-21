/**
 * A phone number written as E.164: a plus, the country's dialling code, then
 * the national number with no leading zero. The account *is* this string
 * (D16), so it has to be written one way only. Otherwise the same person
 * signing in as 024 123 4567 and as +233 24 123 4567 would end up with two
 * accounts, and only one of them would have their orders in it.
 *
 * E.164 allows 15 digits at most, including the dialling code.
 */
const E164 = /^\+[1-9]\d{6,14}$/;

/**
 * Joins a dialling code and a typed national number into one E.164 number, or
 * returns null if what was typed cannot be one.
 */
export function toE164(dialCode: string, national: string): string | null {
  const code = dialCode.replace(/\D/g, "");
  // A leading zero is how a number is written inside its own country. E.164
  // drops it, because the dialling code takes its place.
  const digits = national.replace(/\D/g, "").replace(/^0+/, "");
  if (!code || !digits) return null;
  const phone = `+${code}${digits}`;
  return E164.test(phone) ? phone : null;
}

export function isE164(value: string): boolean {
  return E164.test(value);
}

/** +233241234567 reads as +233 24 123 4567 when shown back to the customer. */
export function readablePhone(phone: string): string {
  const match = /^(\+\d{1,3})(\d{2})(\d{3})(\d+)$/.exec(phone);
  if (!match) return phone;
  return `${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
}
