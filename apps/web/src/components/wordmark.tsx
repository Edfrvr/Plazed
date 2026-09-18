import { Bodoni_Moda } from "next/font/google";

// The wordmark from Edward's artwork (2026-09-18): a high contrast didone
// serif, all caps, widely spaced, in black, with a small green square after
// the D. Only one weight and the latin subset are loaded, because this is the
// only place the face is used.
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/**
 * The Plazed wordmark. Every appearance of the name as a logo comes through
 * here, so replacing it later is one edit. Not final: Edward may add a symbol.
 */
export function Wordmark({ className = "text-xl" }: { className?: string }) {
  return (
    <span className={`${bodoni.className} inline-flex items-end leading-none text-ink ${className}`}>
      <span className="tracking-[0.18em]">PLAZED</span>
      <span aria-hidden className="mb-[0.06em] size-[0.13em] shrink-0 bg-accent" />
    </span>
  );
}
