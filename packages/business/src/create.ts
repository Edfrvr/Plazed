import { tidyUsername, usernameProblem, type UsernameProblem } from "@plazed/core";
import { createBusiness, usernameTaken, type OwnedBusiness } from "@plazed/db";

/**
 * Creating a business (P11, slice 2).
 *
 * The shared part of setting one up: who owns it, what it is called, its handle,
 * roughly what it is and where. Nothing food-specific, because a tailor fills in
 * exactly this. The menu is the next step and it is food's alone.
 *
 * It saves as a **draft**: nothing reaches the Feed until the owner publishes,
 * because a business fills its page in over days and one that cannot be saved
 * half-finished is one nobody finishes.
 */
const NAME_MIN = 2;
const NAME_MAX = 60;
const AREA_MAX = 60;
const CATEGORY_MAX = 40;

export type CreateBusinessResult =
  | { ok: true; business: OwnedBusiness }
  | { ok: false; reason: "bad-name" }
  | { ok: false; reason: "bad-area" }
  | { ok: false; reason: "bad-username"; problem: UsernameProblem }
  | { ok: false; reason: "username-taken" };

export type UsernameCheck =
  | { ok: true; username: string }
  | { ok: false; reason: "bad-username"; problem: UsernameProblem }
  | { ok: false; reason: "username-taken" };

/**
 * Whether a handle could be claimed right now.
 *
 * Only ever advice for a screen. It cannot be a guarantee: between this answer
 * and the insert, somebody else can take it. The unique index decides, and
 * `createBusiness` reads its verdict.
 */
export async function checkUsername(typed: string): Promise<UsernameCheck> {
  const username = tidyUsername(typed);
  const problem = usernameProblem(username);
  if (problem) return { ok: false, reason: "bad-username", problem };
  if (await usernameTaken(username)) return { ok: false, reason: "username-taken" };
  return { ok: true, username };
}

export async function startBusiness(input: {
  ownerAccountId: string;
  name: string;
  username: string;
  category: string | null;
  area: string;
}): Promise<CreateBusinessResult> {
  const name = input.name.trim().replace(/\s+/g, " ");
  if (name.length < NAME_MIN || name.length > NAME_MAX) return { ok: false, reason: "bad-name" };

  const area = input.area.trim().replace(/\s+/g, " ");
  if (area.length === 0 || area.length > AREA_MAX) return { ok: false, reason: "bad-area" };

  const username = tidyUsername(input.username);
  const problem = usernameProblem(username);
  if (problem) return { ok: false, reason: "bad-username", problem };

  const category = input.category?.trim().replace(/\s+/g, " ") ?? "";

  const created = await createBusiness({
    ownerAccountId: input.ownerAccountId,
    // The only kind there is (P11). A tailor gets its own value and its own
    // step, and this is where that choice will be made.
    kind: "food",
    username,
    name,
    category: category.length > 0 ? category.slice(0, CATEGORY_MAX) : null,
    area,
  });

  if (!created.ok) return { ok: false, reason: "username-taken" };
  return { ok: true, business: created.business };
}
