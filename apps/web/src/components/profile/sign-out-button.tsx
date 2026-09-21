"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Signing out has worked over the API since sign-in was built; there was simply
 * nothing to tap. This is that control and nothing more.
 *
 * It is not a Profile screen. Edward has not given the layout for one, and
 * inventing screens from other apps is the mistake at the top of
 * `tasks/lessons.md`, twice. This exists so an account can be left and sign-in
 * tested again, and it is expected to be replaced when the real layout arrives.
 */
export function SignOutButton() {
  const router = useRouter();
  const [working, setWorking] = useState(false);

  async function signOut() {
    setWorking(true);
    try {
      await fetch("/v1/auth/signout", { method: "POST" });
    } catch {
      // Offline, or the request never landed. The session may or may not be
      // gone, so we move on either way and let the server decide what this
      // person is. Guessing here is how you show someone as signed out while
      // they are still signed in.
    }
    // Both, and in this order. `push` leaves the page, `refresh` throws away the
    // cached server render of every page that was fetched while signed in, which
    // otherwise still holds that account's name.
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={working}
      className="min-h-14 w-full rounded-full bg-brand text-[17px] font-semibold text-white disabled:bg-line disabled:text-muted"
    >
      {working ? "Signing out" : "Sign out"}
    </button>
  );
}
