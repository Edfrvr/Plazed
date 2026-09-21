import { uuidv7 } from "uuidv7";

/**
 * The id of every record (P3). It is made here rather than by Postgres, so a
 * record can be created on a phone with no signal, or in a second database
 * after data is split by region, without asking anyone for a number.
 */
export function newId(): string {
  return uuidv7();
}
