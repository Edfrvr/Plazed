"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { AppleMark, GoogleMark } from "./brand-marks";
import { CodeSheet } from "./code-sheet";
import { Dots } from "../dots";
import { useKeyboardCover } from "@/lib/use-keyboard-cover";
import { PlazedName } from "../wordmark";

/** Ghana mobile numbers are nine digits after the country code. */
const DIGITS = 9;

function onlyDigits(value: string): string {
  return value.replace(/\D/g, "").replace(/^0+/, "").slice(0, DIGITS);
}

/** 241234567 reads as 24 123 4567 while it is being typed. */
function grouped(contact: string): string {
  return [contact.slice(0, 2), contact.slice(2, 5), contact.slice(5)].filter(Boolean).join(" ");
}

/**
 * The second sign-in screen, from Edward's reference (2026-09-20): back, the
 * logo, the artwork, the title, one field, Continue, the legal line, then
 * Apple and Google. The account is the phone number (D16), so the field asks
 * for the contact, not an email; the email comes later, for receipts.
 */
export function ContactStep({ mode }: { mode: "create" | "login" }) {
  const [contact, setContact] = useState("");
  const [codeShown, setCodeShown] = useState(false);
  const keyboardCover = useKeyboardCover();
  const [sending, setSending] = useState(false);
  const ready = contact.length === DIGITS;

  return (
    <main
      style={
        keyboardCover > 0
          ? {
              // min-h-dvh would otherwise hold the screen at full height and
              // leave the buttons behind the keyboard.
              height: `calc(100dvh - ${keyboardCover}px)`,
              minHeight: `calc(100dvh - ${keyboardCover}px)`,
            }
          : undefined
      }
      className="mx-auto flex min-h-dvh max-w-md flex-col overflow-hidden px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center">
        <Link
          href="/signin"
          aria-label="Back"
          className="-ml-2 flex size-11 items-center justify-center rounded-full text-ink"
        >
          <ChevronLeft aria-hidden className="size-6" />
        </Link>
        <PlazedName className="mx-auto h-5 w-auto" />
        <span className="size-11" />
      </div>

      <div className="flex flex-1 items-center justify-center py-8">
        <Image src="/brand/icon.svg" alt="" width={220} height={220} className="w-[min(46vw,200px)]" />
      </div>

      <h1 className="mb-5 text-center text-[2rem] font-bold tracking-tight">
        {mode === "create" ? "Create account" : "Log in"}
      </h1>

      <div className="flex min-h-14 items-center gap-2 rounded-full bg-cream px-5">
        <span className="text-[17px] font-semibold text-muted">+233</span>
        <input
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          aria-label="Contact"
          placeholder="24 123 4567"
          value={grouped(contact)}
          onChange={(event) => setContact(onlyDigits(event.target.value))}
          className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-muted"
        />
      </div>

      <button
        type="button"
        disabled={!ready || sending}
        onClick={() => {
          // The dots run until the code step has slid into place.
          setSending(true);
          setCodeShown(true);
          window.setTimeout(() => setSending(false), 400);
        }}
        className="mt-3 min-h-14 rounded-full bg-brand text-[17px] font-semibold text-white disabled:bg-line disabled:text-muted"
      >
        {sending ? <Dots label="Sending your code" /> : "Continue"}
      </button>

      <p className="mt-3 text-center text-[13px] leading-snug text-muted">
        By tapping Continue you agree to our <span className="font-semibold text-ink">Privacy Policy</span>{" "}
        and <span className="font-semibold text-ink">Terms</span>.
      </p>

      <div className="mt-6 flex items-center justify-center gap-4 border-t border-line pt-6">
        {/* Apple sign-in needs an Apple developer account, so it is shown but off. */}
        <button
          type="button"
          disabled
          aria-label="Continue with Apple"
          className="flex size-14 items-center justify-center rounded-full border border-line text-ink"
        >
          <AppleMark className="size-6" />
        </button>
        <button
          type="button"
          disabled
          aria-label="Continue with Google"
          className="flex size-14 items-center justify-center rounded-full border border-line"
        >
          <GoogleMark className="size-6" />
        </button>
      </div>

      <CodeSheet open={codeShown} onClose={() => setCodeShown(false)} contact={contact} />
    </main>
  );
}
