/**
 * True when Plazed is running as the installed app rather than in a browser
 * tab. Android and desktop report it as standalone display mode; iPhone has
 * its own flag on navigator.
 */
export function isInstalledApp(): boolean {
  if (typeof window === "undefined") return false;
  const ios = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return ios || window.matchMedia("(display-mode: standalone)").matches;
}

/** Set when sign-in was asked for as the app opened, not by tapping something. */
export const OPENED_INTO_SIGN_IN = "plazed.opened-into-sign-in";
