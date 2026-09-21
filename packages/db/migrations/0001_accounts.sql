-- Accounts, verification codes and sessions.
--
-- The account is the phone number (D16). Ids are UUIDv7 made in our own code
-- (P3), so there is no serial column anywhere: nothing waits on the database to
-- hand out a number, and two databases can never both hand out the same one.

create table accounts (
  id                uuid primary key,
  phone             text not null unique,
  -- Null until a code was actually checked. Google and Apple hand us a number
  -- without one (D18), so "we have the number" and "we proved it is theirs"
  -- are two different facts and have to be stored as two.
  phone_verified_at timestamptz,
  name              text,
  birthday          date,
  -- For receipts and order updates (D16). Deliberately not verified at sign-up:
  -- asking for a code from two places loses people. It can be fixed in Profile.
  email             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint accounts_phone_is_e164 check (phone ~ '^\+[1-9][0-9]{6,14}$')
);

-- A code is asked for before the account exists, so it hangs off the number
-- rather than an account id.
--
-- The code itself is never stored, only an HMAC of it under a secret that lives
-- outside the database. Six digits is a million guesses, which is nothing to a
-- computer, so a stolen copy of this table must not be enough to work them out.
create table verification_codes (
  id          uuid primary key,
  phone       text not null,
  code_hash   text not null,
  channel     text not null check (channel in ('whatsapp', 'sms')),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  attempts    smallint not null default 0,
  consumed_at timestamptz,
  request_ip  inet
);

-- The only two reads: the newest code for a number, and how many were asked
-- for in the last hour, per number and per address (the O1 limits).
create index verification_codes_phone_created on verification_codes (phone, created_at desc);
create index verification_codes_ip_created on verification_codes (request_ip, created_at desc);

-- The cookie carries the raw token; only its SHA-256 is kept here, so a copy of
-- this table cannot be used to walk into somebody's signed-in app.
create table sessions (
  id           uuid primary key,
  account_id   uuid not null references accounts (id) on delete cascade,
  token_hash   text not null unique,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null,
  last_seen_at timestamptz not null default now(),
  user_agent   text
);

create index sessions_account on sessions (account_id);
