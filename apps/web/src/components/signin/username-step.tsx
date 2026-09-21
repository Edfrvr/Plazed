"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HelpSheet } from "./help-sheet";
import { SetupButton, SetupStep } from "./setup-step";
import { getEveryUsername } from "@/data/business";

const MIN = 3;
const MAX = 20;

/**
 * Customers and businesses share one set of usernames, because both live at
 * plazed.store/@name (D8): two people cannot hold the same one.
 */
const taken = new Set(getEveryUsername());

function clean(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, "")
    .slice(0, MAX);
}

export function UsernameStep() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [helpShown, setHelpShown] = useState(false);

  const free = !taken.has(username);
  const ready = username.length >= MIN && free;

  return (
    <>
      <SetupStep
        title="Pick your username"
        explain="This is your name on Plazed, at plazed.store/@yourname."
        onHelp={() => setHelpShown(true)}
        action={
          <SetupButton label="Next" disabled={!ready} onClick={() => router.push("/signin/birthday")} />
        }
      >
        <div className="flex items-center gap-2">
          <span className="text-2xl font-semibold text-muted">@</span>
          <input
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoFocus
            aria-label="Your username"
            placeholder="amamensah"
            value={username}
            onChange={(event) => setUsername(clean(event.target.value))}
            className="flex min-h-14 w-full items-center rounded-full bg-cream px-5 text-[17px] font-medium outline-none placeholder:text-muted"
          />
        </div>
        <p className="mt-2 min-h-5 pl-8 text-[13px] text-muted" aria-live="polite">
          {username.length >= MIN && !free ? `@${username} is taken` : ""}
        </p>
      </SetupStep>

      <HelpSheet open={helpShown} onClose={() => setHelpShown(false)} />
    </>
  );
}
