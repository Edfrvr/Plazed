"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HelpSheet } from "./help-sheet";
import { SetupButton, SetupStep, fieldClass } from "./setup-step";

/** First screen after the code (Edward, 2026-09-21). */
export function NameStep() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [helpShown, setHelpShown] = useState(false);

  useEffect(() => router.prefetch("/signin/birthday"), [router]);

  return (
    <>
      <SetupStep
        title="What's your name?"
        explain="Businesses see it on your orders, so they know who is at the door."
        onHelp={() => setHelpShown(true)}
        action={
          <SetupButton
            label="Next"
            disabled={name.trim().length < 2}
            onClick={() => router.push("/signin/birthday")}
          />
        }
      >
        <input
          type="text"
          autoComplete="name"
          autoFocus
          aria-label="Your name"
          placeholder="Ama Mensah"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={fieldClass}
        />
      </SetupStep>

      <HelpSheet open={helpShown} onClose={() => setHelpShown(false)} />
    </>
  );
}
