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
 * Until accounts exist, closing sign-in lets the customer into the app, so the
 * screen can be tried on a phone. Remove that once sign-in works.
 */
export function AppGate() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (asked || pathname.startsWith("/signin") || !isInstalledApp()) return;
    asked = true;
    sessionStorage.setItem(OPENED_INTO_SIGN_IN, "yes");
    router.replace("/signin");
  }, [pathname, router]);

  return null;
}
