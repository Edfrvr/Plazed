"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HelpSheet } from "./help-sheet";
import { TermsSheet } from "./terms-sheet";
import { SetupButton, SetupStep, fieldClass } from "./setup-step";

// No minimum age for now (Edward, 2026-09-21). Selling anything age limited
// later, such as alcohol, would mean adding one here.
function isRealDate(birthday: string): boolean {
  const born = new Date(birthday);
  return !Number.isNaN(born.getTime()) && born <= new Date();
}

/** Last screen of setup: the birthday, then the terms (Edward, 2026-09-21). */
export function BirthdayStep() {
  const router = useRouter();
  const [birthday, setBirthday] = useState("");
  const [helpShown, setHelpShown] = useState(false);
  const [termsShown, setTermsShown] = useState(false);

  useEffect(() => router.prefetch("/"), [router]);

  return (
    <>
      <SetupStep
        title="What's your birthday?"
        explain="So there is something waiting for you on the day."
        onHelp={() => setHelpShown(true)}
        action={
          <SetupButton
            label="Continue"
            disabled={!isRealDate(birthday)}
            onClick={() => setTermsShown(true)}
          />
        }
      >
        <input
          type="date"
          autoComplete="bday"
          aria-label="Your birthday"
          value={birthday}
          onChange={(event) => setBirthday(event.target.value)}
          className={fieldClass}
        />
      </SetupStep>

      <TermsSheet
        open={termsShown}
        onClose={() => setTermsShown(false)}
        onAccept={() => router.replace("/")}
      />
      <HelpSheet open={helpShown} onClose={() => setHelpShown(false)} />
    </>
  );
}
