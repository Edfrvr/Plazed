import { setAccountBirthday, setAccountName } from "@plazed/db";

export type SaveResult = { ok: true } | { ok: false; reason: "bad-name" | "bad-birthday" };

const NAME_MAX = 80;

export async function saveName(accountId: string, raw: string): Promise<SaveResult> {
  const name = raw.trim().replace(/\s+/g, " ");
  if (name.length < 1 || name.length > NAME_MAX) return { ok: false, reason: "bad-name" };
  await setAccountName(accountId, name);
  return { ok: true };
}

/**
 * `birthday` is YYYY-MM-DD, as the wheels on `/signin/birthday` produce it.
 *
 * Only impossible dates are refused: 31 February, the future, and anything more
 * than 120 years back. There is no minimum age, which is Edward's call from
 * 2026-09-21; selling anything age limited later would mean adding one here as
 * well as on the screen.
 */
export async function saveBirthday(accountId: string, birthday: string): Promise<SaveResult> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday)) return { ok: false, reason: "bad-birthday" };

  const when = new Date(`${birthday}T00:00:00Z`);
  // A date that rolls over, like 2026-02-31 becoming 3 March, comes back with a
  // different day than the one asked for.
  if (Number.isNaN(when.getTime()) || when.toISOString().slice(0, 10) !== birthday) {
    return { ok: false, reason: "bad-birthday" };
  }

  const now = Date.now();
  const oldest = now - 120 * 365.25 * 24 * 60 * 60 * 1000;
  if (when.getTime() > now || when.getTime() < oldest) {
    return { ok: false, reason: "bad-birthday" };
  }

  await setAccountBirthday(accountId, birthday);
  return { ok: true };
}
