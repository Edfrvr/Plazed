import { newId } from "@plazed/core";
import { read, write } from "./client.ts";

export type Account = {
  id: string;
  phone: string;
  /** Null when we have the number but never proved it is theirs (D18). */
  phoneVerifiedAt: Date | null;
  name: string | null;
  /** YYYY-MM-DD. */
  birthday: string | null;
  email: string | null;
  /** When the account was made, for "Joined ..." on Profile. */
  createdAt: Date;
};

type Row = {
  id: string;
  phone: string;
  phone_verified_at: Date | null;
  birthday: string | null;
  name: string | null;
  email: string | null;
  created_at: Date;
};

function toAccount(row: Row): Account {
  return {
    id: row.id,
    phone: row.phone,
    phoneVerifiedAt: row.phone_verified_at,
    name: row.name,
    birthday: row.birthday,
    email: row.email,
    createdAt: row.created_at,
  };
}

// A birthday is a day, not a moment. Read as a date, the driver turns it into
// midnight in the server's own timezone, which can land on the day before. Read
// as text, the day stays the day the customer chose.
const COLUMNS =
  "id, phone, phone_verified_at, birthday::text as birthday, name, email, created_at";

export async function findAccountByPhone(phone: string): Promise<Account | null> {
  const rows = await read<Row>(`select ${COLUMNS} from accounts where phone = $1`, [phone]);
  return rows[0] ? toAccount(rows[0]) : null;
}

export async function findAccountById(id: string): Promise<Account | null> {
  const rows = await read<Row>(`select ${COLUMNS} from accounts where id = $1`, [id]);
  return rows[0] ? toAccount(rows[0]) : null;
}

/**
 * Makes the account, or hands back the one that is already there. Two taps on
 * Continue, or a retried request, must not make two accounts for one number,
 * and the number is what identifies a person (D16).
 */
export async function createAccount(phone: string, verified: boolean): Promise<Account> {
  const rows = await write<Row>(
    `insert into accounts (id, phone, phone_verified_at)
     values ($1, $2, $3)
     on conflict (phone) do update
       set phone_verified_at = coalesce(accounts.phone_verified_at, excluded.phone_verified_at),
           updated_at = now()
     returning ${COLUMNS}`,
    [newId(), phone, verified ? new Date() : null],
  );
  const row = rows[0];
  if (!row) throw new Error("createAccount returned no row");
  return toAccount(row);
}

export async function setAccountName(id: string, name: string): Promise<void> {
  await write("update accounts set name = $2, updated_at = now() where id = $1", [id, name]);
}

/** `birthday` is YYYY-MM-DD, as the wheels on `/signin/birthday` produce it. */
export async function setAccountBirthday(id: string, birthday: string): Promise<void> {
  await write("update accounts set birthday = $2, updated_at = now() where id = $1", [
    id,
    birthday,
  ]);
}
