"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { OPENED_INTO_SIGN_IN, isInstalledApp } from "@/lib/installed";

// Once per open. Without this, closing sign-in would send the customer
// straight back to it.
let asked = false;

/**
 * The installed app asks for sign-in before anything else (D15). On the web
 * nothing is walled off: sign-in appears only when someone orders, adds a
 * favourite or messages a business. It runs while the opening screen is still
 * covering the app, so there is nothing to see.
 *
 * Somebody already signed in is not asked again, which is the whole point of the
 * long-lived session in O1: most opens cost no code and no typing.
 *
 * Closing sign-in still lets the customer into the app. That stays until O1
 * sends codes for real, because a code only reaches the terminal running the
 * app today, so walling off the installed app would lock Edward out of it.
 */
export function AppGate() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (asked || pathname.startsWith("/signin") || !isInstalledApp()) return;
    asked = true;

    void (async () => {
      try {
        const response = await fetch("/v1/auth/me");
        if (response.ok) return;
      } catch {
        // No connection. Sending them to a screen that cannot finish would trap
        // them, so they get the app and are asked when they next order.
        return;
      }
      sessionStorage.setItem(OPENED_INTO_SIGN_IN, "yes");
      router.replace("/signin");
    })();
  }, [pathname, router]);

  return null;
}
