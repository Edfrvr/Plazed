"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

/**
 * Local only until sign-in exists (after build step 6): tapping it changes the
 * button here and now, nothing is saved.
 */
export function FavouriteButton({ added }: { added: boolean }) {
  const [inFavourites, setInFavourites] = useState(added);

  return (
    <button
      type="button"
      aria-pressed={inFavourites}
      onClick={() => setInFavourites((was) => !was)}
      className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-full border text-[15px] font-semibold ${
        inFavourites ? "border-line bg-cream text-ink" : "border-brand bg-brand text-white"
      }`}
    >
      <Heart aria-hidden className="size-5" fill={inFavourites ? "currentColor" : "none"} />
      {inFavourites ? "In Favourites" : "Add to Favourites"}
    </button>
  );
}
