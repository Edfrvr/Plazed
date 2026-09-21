"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HelpSheet } from "./help-sheet";
import { TermsSheet } from "./terms-sheet";
import { SetupButton, SetupStep, fieldClass } from "./setup-step";

const YOUNGEST = 13; // under this, an account is not offered at all

function isOldEnough(birthday: string): boolean {
  const born = new Date(birthday);
  if (Number.isNaN(born.getTime())) return false;
  const oldest = new Date();
  oldest.setFullYear(oldest.getFullYear() - YOUNGEST);
  return born <= oldest;
}

/** Last screen of setup: the birthday, then the terms (Edward, 2026-09-21). */
export function BirthdayStep() {
  const router = useRouter();
  const [birthday, setBirthday] = useState("");
  const [helpShown, setHelpShown] = useState(false);
  const [termsShown, setTermsShown] = useState(false);

  return (
    <>
      <SetupStep
        title="What's your birthday?"
        explain="It keeps Plazed for the right ages, and your treats come on the day."
        onHelp={() => setHelpShown(true)}
        action={
          <SetupButton
            label="Continue"
            disabled={!isOldEnough(birthday)}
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
