"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleQuestionMark, X } from "lucide-react";
import { Sheet } from "../sheet";
import { SUPPORT_WHATSAPP } from "@/data/support";

const LENGTH = 6;

/** 241234567 reads back as +233 24 123 4567. */
function readable(contact: string): string {
  return `+233 ${contact.slice(0, 2)} ${contact.slice(2, 5)} ${contact.slice(5)}`;
}

/**
 * The code step, from Edward's reference (2026-09-20): it slides up over the
 * contact screen, the code is typed into six boxes, and the question mark
 * leads to support. There is nothing to reset, because there is no password
 * (D16), so help means talking to a person.
 */
export function CodeSheet({
  open,
  onClose,
  contact,
}: {
  open: boolean;
  onClose: () => void;
  contact: string;
}) {
  const router = useRouter();
  const codeRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [helpShown, setHelpShown] = useState(false);

  // Six digits and the account setup begins. Checking the code itself waits
  // for accounts to exist; nothing here is saved yet.
  useEffect(() => {
    if (code.length === LENGTH) router.push("/signin/name");
  }, [code, router]);

  // The sheet arrives ready to type: the number pad up and the cursor in the
  // first box. The microtask waits for the dialog to be open, since focus in a
  // closed dialog is dropped, while staying in the tap that opened it, which
  // is what phones require before they raise the keyboard.
  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => codeRef.current?.focus());
    router.prefetch("/signin/name");
  }, [open, router]);

  // Emptying the boxes while the sheet is still sliding away makes them flash,
  // so it waits for the sheet to be gone (its slide is 300ms).
  function close() {
    onClose();
    window.setTimeout(() => {
      setCode("");
      setHelpShown(false);
    }, 200);
  }

  return (
    <Sheet open={open} onClose={close} label="Verify it's you">
      <div className="px-5 pt-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label={helpShown ? "Back to the code" : "Get help"}
            aria-pressed={helpShown}
            onClick={() => setHelpShown((shown) => !shown)}
            className="flex size-11 items-center justify-center rounded-full text-muted"
          >
            <CircleQuestionMark aria-hidden className="size-6" />
          </button>
          <h2 className="text-lg font-bold">{helpShown ? "Get help" : "Verify it's you"}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="flex size-11 items-center justify-center rounded-full bg-cream text-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        {helpShown ? (
          <div className="py-5">
            <p className="text-[15px] leading-relaxed text-muted">
              Trouble with your number, or not getting the code? Message Plazed and a person will
              sort it out.
            </p>
            {SUPPORT_WHATSAPP && (
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP}`}
                className="mt-4 flex min-h-13 items-center justify-center rounded-full bg-brand px-6 text-[17px] font-semibold text-white"
              >
                Message Plazed
              </a>
            )}
          </div>
        ) : (
          <div className="py-5">
            <p className="text-[15px] text-muted">
              Enter the 6-digit code we sent to {readable(contact)}.
            </p>

            <label className="relative mt-5 flex gap-2.5">
              <span className="sr-only">6-digit code</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={LENGTH}
                ref={codeRef}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, LENGTH))}
                className="absolute inset-0 w-full text-transparent caret-transparent opacity-0"
              />
              {Array.from({ length: LENGTH }, (_, box) => (
                <span
                  key={box}
                  aria-hidden
                  className={`flex h-16 flex-1 items-center justify-center rounded-2xl text-3xl font-semibold ${
                    box === code.length ? "bg-cream ring-2 ring-brand" : "bg-cream"
                  }`}
                >
                  {code[box] ?? ""}
                </span>
              ))}
            </label>
          </div>
        )}
      </div>
    </Sheet>
  );
}
