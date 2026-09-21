"use client";

import { ArrowUpRight } from "lucide-react";
import { Sheet } from "../sheet";

/**
 * The last step before the app opens, from Edward's reference (2026-09-21).
 * The documents are listed so they can be read, then one button accepts them.
 * Ghana's Data Protection Act (O5) is why the privacy policy is named here.
 *
 * The rows do not open anything yet: the documents themselves are written by a
 * lawyer, not by us, and are waiting on Edward.
 */
const DOCUMENTS = ["Terms of Service", "Privacy Policy", "Community Guidelines"];

export function TermsSheet({
  open,
  onClose,
  onAccept,
}: {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} label="Our terms">
      <div className="px-5 pt-6">
        <h2 className="text-2xl font-bold tracking-tight">Read our terms</h2>
        <p className="mt-2 text-[15px] leading-snug text-muted">
          Please read and accept these before you start ordering on Plazed.
        </p>

        <ul className="mt-5">
          {DOCUMENTS.map((document) => (
            <li key={document}>
              <span className="flex min-h-14 items-center justify-between border-b border-line text-[17px]">
                {document}
                <ArrowUpRight aria-hidden className="size-5 text-muted" />
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-[13px] leading-snug text-muted">
          By continuing you agree to the Terms of Service, and you understand the Privacy Policy and
          Community Guidelines.
        </p>

        <button
          type="button"
          onClick={onAccept}
          className="mt-5 min-h-14 w-full rounded-full bg-brand text-[17px] font-semibold text-white"
        >
          Accept and continue
        </button>
      </div>
    </Sheet>
  );
}
