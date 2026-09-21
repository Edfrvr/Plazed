"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronLeft } from "lucide-react";
import { toE164 } from "@plazed/core";
import { AppleMark, GoogleMark } from "./brand-marks";
import { OFFLINE, errorFrom } from "./messages";
import { CodeSheet } from "./code-sheet";
import { CountrySheet } from "./country-sheet";
import { homeCountry } from "@/data/countries";
import { Dots } from "../dots";
import { PlazedName } from "../wordmark";

// Shortest and longest a national number runs to anywhere in the world.
const SHORTEST = 6;
const LONGEST = 14;

function onlyDigits(value: string): string {
  return value.replace(/\D/g, "").replace(/^0+/, "").slice(0, LONGEST);
}

/** 241234567 reads as 24 123 4567 while it is being typed. */
function grouped(contact: string): string {
  return contact.replace(/(\d{2})(\d{3})(\d{0,4})(\d*)/, "$1 $2 $3 $4").trim();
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
  const [sending, setSending] = useState(false);
  const [country, setCountry] = useState(homeCountry);
  const [countryShown, setCountryShown] = useState(false);
  const [error, setError] = useState("");
  const ready = contact.length >= SHORTEST;
  const phone = toE164(country.code, contact);

  // The code is asked for here, before the sheet opens, so a number the server
  // refuses is said so on this screen rather than behind a sheet the customer
  // then has to close.
  async function sendCode() {
    if (!phone) {
      setError("That number doesn't look right.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await fetch("/v1/auth/code", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      if (response.ok) {
        setCodeShown(true);
        return;
      }
      setError(await errorFrom(response));
    } catch {
      setError(OFFLINE);
    } finally {
      setSending(false);
    }
  }

  return (
    // The screen never resizes for the keyboard: the keyboard simply covers the
    // bottom of it, hiding Apple and Google. Shrinking the screen instead made
    // Continue jump as the keyboard came and went (Edward, 2026-09-21).
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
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

      <div className="flex min-h-14 items-center rounded-full bg-cream pr-5">
        {/* Tap the country to change it; Plazed opens on Ghana. */}
        <button
          type="button"
          onClick={() => setCountryShown(true)}
          aria-label={`Country: ${country.name}`}
          className="flex min-h-14 items-center gap-1 rounded-full pr-2 pl-5"
        >
          <span aria-hidden className="text-xl">
            {country.flag}
          </span>
          <ChevronDown aria-hidden className="size-4 text-muted" />
          <span className="ml-1 text-[17px] font-semibold text-muted">+{country.code}</span>
        </button>
        <input
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          aria-label="Contact"
          placeholder={country.iso === "GH" ? "24 123 4567" : "Phone number"}
          value={grouped(contact)}
          onChange={(event) => setContact(onlyDigits(event.target.value))}
          className="min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none placeholder:text-muted"
        />
      </div>

      {error && (
        <p role="alert" className="mt-2 px-5 text-[13px] leading-snug text-brand">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={!ready || sending}
        onClick={sendCode}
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

      <CodeSheet
        open={codeShown}
        onClose={() => setCodeShown(false)}
        phone={phone ?? ""}
        shown={`+${country.code} ${grouped(contact)}`}
      />
      <CountrySheet
        open={countryShown}
        onClose={() => setCountryShown(false)}
        onPick={setCountry}
        chosen={country}
      />
    </main>
  );
}
