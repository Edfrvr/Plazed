"use client";

import { Sheet } from "../sheet";
import { SUPPORT_WHATSAPP } from "@/data/support";

/** There is no password to reset (D16), so help means reaching a person. */
export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Get help">
      <div className="px-5 pt-6">
        <h2 className="text-2xl font-bold tracking-tight">Get help</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Stuck setting up your account? Message Plazed and a person will sort it out.
        </p>
        {SUPPORT_WHATSAPP && (
          <a
            href={`https://wa.me/${SUPPORT_WHATSAPP}`}
            className="mt-5 flex min-h-14 items-center justify-center rounded-full bg-brand text-[17px] font-semibold text-white"
          >
            Message Plazed
          </a>
        )}
        <button
          type="button"
          onClick={onClose}
          className="mt-3 min-h-14 w-full rounded-full border border-line text-[17px] font-semibold text-ink"
        >
          Back
        </button>
      </div>
    </Sheet>
  );
}
