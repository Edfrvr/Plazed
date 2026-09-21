"use client";

import Image from "next/image";
import { CircleQuestionMark } from "lucide-react";
import { PlazedName } from "../wordmark";

/**
 * The shape every screen after the code shares, from Edward's references
 * (2026-09-21): the logo with a question mark beside it, the artwork, then the
 * question, a line under it, the field and the button at the bottom.
 */
export function SetupStep({
  title,
  explain,
  onHelp,
  children,
  action,
}: {
  title: string;
  explain: string;
  onHelp: () => void;
  children: React.ReactNode;
  action: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center">
        <span className="size-11" />
        <PlazedName className="mx-auto h-5 w-auto" />
        <button
          type="button"
          aria-label="Get help"
          onClick={onHelp}
          className="flex size-11 items-center justify-center rounded-full text-muted"
        >
          <CircleQuestionMark aria-hidden className="size-6" />
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center py-8">
        <Image src="/brand/icon.svg" alt="" width={220} height={220} className="w-[min(46vw,200px)]" />
      </div>

      <h1 className="text-center text-[2rem] leading-tight font-bold tracking-tight">{title}</h1>
      <p className="mt-2 mb-5 text-center text-[15px] leading-snug text-muted">{explain}</p>

      {children}
      <div className="mt-3">{action}</div>
    </main>
  );
}

export function SetupButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="min-h-14 w-full rounded-full bg-brand text-[17px] font-semibold text-white disabled:bg-line disabled:text-muted"
    >
      {label}
    </button>
  );
}

export const fieldClass =
  "flex min-h-14 w-full items-center rounded-full bg-cream px-5 text-[17px] font-medium outline-none placeholder:text-muted";
