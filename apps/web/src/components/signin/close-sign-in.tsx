"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { OPENED_INTO_SIGN_IN } from "@/lib/installed";

/** Back to whatever the customer was doing when sign-in was asked for. */
export function CloseSignIn() {
  const router = useRouter();

  function close() {
    // Opening the installed app lands here with nothing behind it (AppGate).
    if (sessionStorage.getItem(OPENED_INTO_SIGN_IN)) {
      sessionStorage.removeItem(OPENED_INTO_SIGN_IN);
      router.replace("/");
      return;
    }
    router.back();
  }

  return (
    <button
      type="button"
      aria-label="Close"
      onClick={close}
      className="-ml-2 flex size-11 items-center justify-center rounded-full text-white/90"
    >
      <X aria-hidden className="size-6" />
    </button>
  );
}
