"use client";

import { useEffect, useRef } from "react";
import { useKeyboardCover } from "@/lib/use-keyboard-cover";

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
      // Put the keyboard away first, so it and the sheet leave together
      // instead of one after the other.
      if (dialog.contains(document.activeElement)) {
        (document.activeElement as HTMLElement).blur();
      }
      closedByUs.current = true;
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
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
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-md translate-y-full overflow-y-auto rounded-t-3xl bg-surface p-0 text-ink transition-[translate,overlay,display] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] transition-discrete backdrop:bg-black/50 backdrop:opacity-0 backdrop:transition-[opacity,overlay,display] backdrop:duration-300 backdrop:transition-discrete open:translate-y-0 open:backdrop:opacity-100 motion-reduce:transition-none starting:open:translate-y-full starting:open:backdrop:opacity-0"
    >
      {/*
        The sheet stays against the bottom of the screen; its contents are
        padded past the keyboard instead. Moving the sheet itself leaves it
        floating with the page showing underneath.
      */}
      <div
        className="pb-[calc(1rem+env(safe-area-inset-bottom))] transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={keyboardCover > 0 ? { paddingBottom: keyboardCover + 16 } : undefined}
      >
        {children}
      </div>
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
