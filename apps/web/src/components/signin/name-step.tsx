"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HelpSheet } from "./help-sheet";
import { OFFLINE, errorFrom } from "./messages";
import { SetupButton, SetupStep, fieldClass } from "./setup-step";

/** First screen after the code (Edward, 2026-09-21). */
export function NameStep() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [helpShown, setHelpShown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => router.prefetch("/signin/birthday"), [router]);

  async function save() {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/v1/auth/name", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (response.ok) {
        router.push("/signin/birthday");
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
        title="What's your name?"
        explain="Businesses see it on your orders, so they know who is at the door."
        onHelp={() => setHelpShown(true)}
        action={
          <SetupButton label="Next" disabled={name.trim().length < 2 || saving} onClick={save} />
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
        {error && (
          <p role="alert" className="mt-2 px-5 text-[13px] leading-snug text-brand">
            {error}
          </p>
        )}
      </SetupStep>

      <HelpSheet open={helpShown} onClose={() => setHelpShown(false)} />
    </>
  );
}
