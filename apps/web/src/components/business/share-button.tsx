"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/**
 * In app mode (D12) there is no address bar to copy a link from. Phones get
 * their own share menu; browsers without one get the link copied instead.
 */
export function ShareButton({ name, url }: { name: string; url: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
      } catch {
        // Closing the share menu without picking anything lands here.
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={share}
      className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line px-5 text-[15px] font-semibold text-ink"
    >
      {copied ? <Check aria-hidden className="size-5" /> : <Share2 aria-hidden className="size-5" />}
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}
