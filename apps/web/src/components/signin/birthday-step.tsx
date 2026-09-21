"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HelpSheet } from "./help-sheet";
import { OFFLINE, errorFrom } from "./messages";
import { TermsSheet } from "./terms-sheet";
import { SetupButton, SetupStep } from "./setup-step";
import { DateWheel } from "./date-wheel";

// No minimum age for now (Edward, 2026-09-21). Selling anything age limited
// later, such as alcohol, would mean adding one here.

/** Last screen of setup: the birthday, then the terms (Edward, 2026-09-21). */
export function BirthdayStep() {
  const router = useRouter();
  const [birthday, setBirthday] = useState("");
  const [picked, setPicked] = useState(false);
  const [helpShown, setHelpShown] = useState(false);
  const [termsShown, setTermsShown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => router.prefetch("/"), [router]);

  // The birthday is saved before the terms, not after, so accepting them is the
  // last thing that happens and the app opens the moment it is tapped.
  async function save() {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/v1/auth/birthday", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ birthday }),
      });
      if (response.ok) {
        setTermsShown(true);
        return;
      }
      setError(await errorFrom(response));
    } catch {
      setError(OFFLINE);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <SetupStep
        title="What's your birthday?"
        explain="So there is something waiting for you on the day."
        onHelp={() => setHelpShown(true)}
        action={
          <SetupButton label="Continue" disabled={!picked || !birthday || saving} onClick={save} />
        }
      >
        <DateWheel value={birthday} onChange={setBirthday} onTouch={() => setPicked(true)} />
        {error && (
          <p role="alert" className="mt-2 text-center text-[13px] leading-snug text-brand">
            {error}
          </p>
        )}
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
