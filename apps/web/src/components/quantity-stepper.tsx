"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_PER_DISH } from "@/lib/cart";

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
}: {
  value: number;
  onChange: (next: number) => void;
  /** Named for screen readers, which otherwise just hear "plus". */
  label: string;
  min?: number;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`One less ${label}`}
        className="flex size-11 items-center justify-center rounded-full bg-cream text-ink disabled:opacity-40"
      >
        <Minus aria-hidden className="size-5" />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-base font-semibold">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_PER_DISH}
        aria-label={`One more ${label}`}
        className="flex size-11 items-center justify-center rounded-full bg-cream text-ink disabled:opacity-40"
      >
        <Plus aria-hidden className="size-5" />
      </button>
    </div>
  );
}
