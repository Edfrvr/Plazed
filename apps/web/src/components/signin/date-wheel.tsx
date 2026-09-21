"use client";

import { useEffect, useRef, useState } from "react";

const ROW = 40; // height of one row, and what a scroll position is measured in
const SHOWN = 5; // rows on screen, so the chosen one sits in the middle
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT = MONTHS.map((month) => month.slice(0, 3));
const OLDEST = 1920;

function daysIn(month: number, year: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, step) => from + step);
}

/** One scrolling column. The row in the middle is the chosen one. */
function Column({
  values,
  index,
  onIndex,
  label,
  wide,
}: {
  values: (string | number)[];
  index: number;
  onIndex: (index: number) => void;
  label: string;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const settling = useRef(0);

  // Put the chosen row in the middle: on first paint, and again if the column
  // shortens under it (February after a long month).
  useEffect(() => {
    const column = ref.current;
    if (!column) return;
    const top = Math.min(index, values.length - 1) * ROW;
    if (Math.abs(column.scrollTop - top) > 1) column.scrollTop = top;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the column itself changes
  }, [values.length]);

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      tabIndex={-1}
      onScroll={(event) => {
        const column = event.currentTarget;
        window.clearTimeout(settling.current);
        const chosen = Math.max(0, Math.min(values.length - 1, Math.round(column.scrollTop / ROW)));
        if (chosen !== index) onIndex(chosen);
        // Settle on a whole row once the finger lets go.
        settling.current = window.setTimeout(() => {
          column.scrollTo({ top: chosen * ROW, behavior: "smooth" });
        }, 120);
      }}
      className={`no-scrollbar snap-y snap-mandatory overflow-y-scroll overscroll-contain ${
        wide ? "flex-[1.4]" : "flex-1"
      }`}
      style={{ height: ROW * SHOWN }}
    >
      <div style={{ height: ROW * ((SHOWN - 1) / 2) }} />
      {values.map((value, row) => (
        <div
          key={value}
          aria-selected={row === index}
          role="option"
          className={`flex snap-center items-center justify-center text-xl transition-colors ${
            row === index ? "font-semibold text-ink" : "text-muted/70"
          }`}
          style={{ height: ROW }}
        >
          {value}
        </div>
      ))}
      <div style={{ height: ROW * ((SHOWN - 1) / 2) }} />
    </div>
  );
}

/**
 * The birthday picker Edward asked for (2026-09-21): three wheels on the page
 * itself, day, month and year, rather than the phone's own date popup. The
 * value is kept as an ISO date so it can be stored as one later.
 */
export function DateWheel({
  value,
  onChange,
  onTouch,
}: {
  value: string;
  /** Must keep the same identity between renders, such as a setState. */
  onChange: (value: string) => void;
  /** Called the first time a wheel is moved, so today's date is not taken as an answer. */
  onTouch: () => void;
}) {
  const start = value ? new Date(value) : new Date();
  const [day, setDay] = useState(start.getDate() - 1);
  const [month, setMonth] = useState(start.getMonth());
  const [year, setYear] = useState(start.getFullYear());

  const years = range(OLDEST, new Date().getFullYear());
  const days = range(1, daysIn(month, year));
  const chosenDay = Math.min(day, days.length - 1);

  useEffect(() => {
    const picked = new Date(Date.UTC(year, month, chosenDay + 1));
    onChange(picked.toISOString().slice(0, 10));
  }, [chosenDay, month, year, onChange]);

  return (
    <div>
      <p className="flex min-h-14 items-center rounded-full bg-cream px-5 text-[17px] font-semibold">
        {SHORT[month]} {chosenDay + 1}, {year}
      </p>

      <div className="relative isolate mt-5 flex">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-10 -translate-y-1/2 rounded-xl bg-cream"
        />
        <Column
          values={days}
          index={chosenDay}
          onIndex={(i) => {
            setDay(i);
            onTouch();
          }}
          label="Day"
        />
        <Column
          values={MONTHS}
          index={month}
          onIndex={(i) => {
            setMonth(i);
            onTouch();
          }}
          label="Month"
          wide
        />
        <Column
          values={years}
          index={years.indexOf(year)}
          onIndex={(i) => {
            setYear(years[i]);
            onTouch();
          }}
          label="Year"
        />
      </div>
    </div>
  );
}
