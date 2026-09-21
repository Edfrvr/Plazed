"use client";

import { useRef, useState } from "react";
import { Search } from "lucide-react";
import { Sheet } from "../sheet";
import { countries, type Country } from "@/data/countries";

/**
 * Picking a country by typing, not by scrolling through two hundred of them
 * (Edward, 2026-09-21). The name or the dialling code both find it.
 */
export function CountrySheet({
  open,
  onClose,
  onPick,
  chosen,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (country: Country) => void;
  chosen: Country;
}) {
  const [look, setLook] = useState("");
  const listRef = useRef<HTMLUListElement>(null);

  const wanted = look.trim().toLowerCase().replace(/^\+/, "");
  const shown = wanted
    ? countries.filter(
        (country) =>
          country.name.toLowerCase().includes(wanted) || country.code.startsWith(wanted),
      )
    : countries;

  function pick(country: Country) {
    onPick(country);
    setLook("");
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose} label="Choose a country">
      <div className="px-5 pt-6">
        <h2 className="text-2xl font-bold tracking-tight">Your country</h2>

        <div className="mt-4 flex min-h-13 items-center gap-2 rounded-full bg-cream px-5">
          <Search aria-hidden className="size-5 shrink-0 text-muted" />
          <input
            type="search"
            aria-label="Find your country"
            placeholder="Country or code"
            value={look}
            onChange={(event) => setLook(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted"
          />
        </div>

        <ul ref={listRef} className="mt-2 max-h-[46dvh] overflow-y-auto">
          {shown.map((country) => (
            <li key={country.iso}>
              <button
                type="button"
                onClick={() => pick(country)}
                aria-current={country.iso === chosen.iso}
                className="flex min-h-14 w-full items-center gap-3 border-b border-line text-left text-[17px]"
              >
                <span aria-hidden className="text-2xl">
                  {country.flag}
                </span>
                <span className="flex-1 truncate">{country.name}</span>
                <span className="text-muted">+{country.code}</span>
              </button>
            </li>
          ))}
          {shown.length === 0 && (
            <li className="py-6 text-center text-[15px] text-muted">Nothing by that name</li>
          )}
        </ul>
      </div>
    </Sheet>
  );
}
