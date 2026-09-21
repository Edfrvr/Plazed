"use client";

import { useEffect, useRef, useState } from "react";

/**
 * How much of the screen the phone's keyboard is covering. On iPhone the page
 * keeps its full height when the keyboard opens, so a sheet sitting at the
 * bottom ends up behind it; this is what lifts it clear.
 */
function useKeyboardCover(): number {
  const [cover, setCover] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const measure = () =>
      setCover(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop));

    measure();
    viewport.addEventListener("resize", measure);
    viewport.addEventListener("scroll", measure);
    return () => {
      viewport.removeEventListener("resize", measure);
      viewport.removeEventListener("scroll", measure);
    };
  }, []);

  return cover;
}

/**
 * A panel that slides up from the bottom. Built on the browser's own dialog so
 * Escape, focus trapping and the backdrop behave correctly without us
 * reimplementing them.
 */
export function Sheet({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const keyboardCover = useKeyboardCover();
  // dialog.close() fires the same close event a user does. Without this the
  // parent hears about a close it asked for, and can tear down what it was
  // opening in its place.
  const closedByUs = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) {
      closedByUs.current = true;
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      style={{ marginBottom: keyboardCover }}
      onClose={() => {
        if (closedByUs.current) {
          closedByUs.current = false;
          return;
        }
        onClose();
      }}
      onClick={(event) => {
        // The dialog element itself is the backdrop area; its contents are not.
        if (event.target === ref.current) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-md translate-y-full overflow-y-auto rounded-t-3xl bg-surface p-0 text-ink transition-[translate,overlay,display] duration-200 ease-out transition-discrete backdrop:bg-black/50 open:translate-y-0 motion-reduce:transition-none starting:open:translate-y-full"
    >
      <div className="pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>
    </dialog>
  );
}

/** The grab handle every sheet shows at the top. */
export function SheetHandle() {
  return (
    <div className="sticky top-0 z-10 flex justify-center bg-surface pt-3 pb-2">
      <span aria-hidden className="h-1 w-10 rounded-full bg-line" />
    </div>
  );
}
