-- What actually happened to the message carrying a sign-in code.
--
-- Why this exists: Arkesel answers "success" the moment it accepts a message,
-- which is not the same as a phone receiving one. On 2026-09-21 every message
-- sat in PENDING APPROVAL while the account was charged, and on 2026-09-22 a
-- real code took about 30 minutes to arrive, by which time it had expired.
-- Neither could be investigated, because the message id Arkesel hands back was
-- thrown away. Without these columns there is no way to ask "what happened to
-- that code", only a guess.

alter table verification_codes
  -- Which provider carried it. Null for a code that was never sent by SMS at
  -- all, such as one the terminal printed during development.
  add column provider text,
  -- Their id for the message, which is the only handle their API accepts for
  -- asking about it later.
  add column provider_message_id text,
  -- Their last word on it: DELIVERED, SUBMITTED, QUEUED, EXPIRED,
  -- NOT_DELIVERED, PROHIBITED, PENDING APPROVAL, and others. Deliberately free
  -- text and not a check constraint: Arkesel's own documentation says its list
  -- is not complete, so a value we have never seen must be recorded rather than
  -- rejected. A migration is a bad place to find out about a new status.
  add column delivery_status text,
  add column delivery_status_at timestamptz;

-- The delivery callback arrives knowing only the provider's id, so that is the
-- column it has to find a row by. Partial, because the vast majority of rows
-- either have no id yet or are old, and an index only has to cover the ones a
-- callback could still be about.
create index verification_codes_provider_message_id_idx
  on verification_codes (provider_message_id)
  where provider_message_id is not null;
