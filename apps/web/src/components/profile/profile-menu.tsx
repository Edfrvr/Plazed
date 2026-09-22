"use client";

import {
  CreditCard,
  CircleQuestionMark,
  FileText,
  LogOut,
  Menu as MenuIcon,
  Settings,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sheet } from "../sheet";

/**
 * The Profile menu, from Edward's reference (2026-09-21): a hamburger at the top
 * right, and tapping it pulls a sheet up from the bottom titled Menu, with a
 * close control, a row per destination, and Log out last and in red.
 *
 * The rows are the ones Edward picked. Manage memberships, Partners, Affiliates,
 * Resolution center and Accounts were in his reference and are not us, so they
 * are not here. His reference also carries a light and dark theme switcher;
 * Plazed has one theme (white, cream and red) so there is nothing to switch.
 *
 * Only Log out does anything yet. The rest name real destinations that do not
 * exist: Account settings and the legal documents are waiting on Edward, payment
 * is waiting on O2, and Contact support needs the WhatsApp number that
 * `src/data/support.ts` is still missing. This follows the terms sheet, which
 * lists the same documents the same way for the same reason.
 */
type Row = {
  label: string;
  icon: typeof Settings;
  /** What is still needed before this row can go anywhere. */
  waitingOn: string;
};

const ROWS: Row[] = [
  { label: "Account settings", icon: Settings, waitingOn: "Edward's layout" },
  { label: "Payment methods", icon: CreditCard, waitingOn: "the payment company (O2)" },
  { label: "Contact support", icon: CircleQuestionMark, waitingOn: "the support WhatsApp number" },
  { label: "Terms of Service", icon: FileText, waitingOn: "the document" },
  { label: "Privacy Policy", icon: ShieldCheck, waitingOn: "the document" },
  { label: "Community Guidelines", icon: FileText, waitingOn: "the document" },
];

export function ProfileMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/v1/auth/signout", { method: "POST" });
    } catch {
      // Offline, or the request never landed. The session may or may not be
      // gone, so we move on either way and let the server decide what this
      // person is. Guessing here is how you show someone as signed out while
      // they are still signed in.
    }
    setOpen(false);
    // Both, and in this order. `push` leaves the page, `refresh` throws away the
    // cached server render of every page fetched while signed in, which
    // otherwise still holds that account's name.
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Menu"
        className="flex size-11 items-center justify-center rounded-full bg-cream"
      >
        <MenuIcon aria-hidden className="size-5" />
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} label="Menu">
        <div className="px-5 pt-5">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="flex size-11 items-center justify-center rounded-full bg-cream"
            >
              <X aria-hidden className="size-5" />
            </button>
            <h2 className="mx-auto pr-11 text-[17px] font-semibold">Menu</h2>
          </div>

          <ul className="mt-5">
            {/*
              The one row that goes somewhere. Nobody can order from a shop that
              cannot be created, so this is the way into the business side (P11).
            */}
            <li>
              <Link
                href="/business"
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center gap-4 text-[17px]"
              >
                <Store aria-hidden className="size-6 text-muted" />
                My business
              </Link>
            </li>
            {ROWS.map((row) => (
              <li key={row.label}>
                <span className="flex min-h-14 items-center gap-4 text-[17px]">
                  <row.icon aria-hidden className="size-6 text-muted" />
                  {row.label}
                </span>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="flex min-h-14 w-full items-center gap-4 text-[17px] font-medium text-brand disabled:text-muted"
              >
                <LogOut aria-hidden className="size-6" />
                {signingOut ? "Logging out" : "Log out"}
              </button>
            </li>
          </ul>
        </div>
      </Sheet>
    </>
  );
}
