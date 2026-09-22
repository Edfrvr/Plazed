"use client";

import { Check, Loader, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { USERNAME_MAX, tidyUsername, type UsernameProblem } from "@plazed/core";

/**
 * The shared first step of setting up any business (P11): what it is called, its
 * handle, what it is and where. Nothing food-specific, because a tailor fills in
 * exactly this. The menu comes next and belongs to food alone.
 *
 * Layout is a proposal for Edward, not a reference he gave. He defines screens.
 */
const CHECK_AFTER_MS = 400;

/** What the server said about one particular handle. */
type Answer =
  | { state: "free" }
  | { state: "taken" }
  | { state: "bad"; problem: UsernameProblem };

type Availability = { state: "idle" } | { state: "checking" } | Answer;

function problemLine(problem: UsernameProblem): string {
  switch (problem) {
    case "too-short":
      return "A bit longer, at least 3 characters.";
    case "too-long":
      return `A bit shorter, at most ${USERNAME_MAX} characters.`;
    case "reserved":
      return "Plazed keeps that one. Try another.";
    default:
      return "Small letters, numbers and underscores only.";
  }
}

export function CreateBusinessForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");
  /** The answer, and which handle it was about, so a stale one is never shown. */
  const [checked, setChecked] = useState<{ username: string; answer: Answer } | null>(null);
  const [saving, setSaving] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);

  const handle = tidyUsername(username);

  /**
   * Asked a moment after typing stops, not on every keystroke: one request per
   * letter would be a lot of database questions to answer a question nobody has
   * finished asking.
   */
  useEffect(() => {
    if (handle.length === 0) return;
    let dropped = false;
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/v1/businesses/username?u=${encodeURIComponent(handle)}`);
        const body: unknown = await response.json();
        const answer = body as { free?: boolean; taken?: boolean; problem?: UsernameProblem };
        if (dropped) return;
        if (answer.free) setChecked({ username: handle, answer: { state: "free" } });
        else if (answer.taken) setChecked({ username: handle, answer: { state: "taken" } });
        else if (answer.problem) {
          setChecked({ username: handle, answer: { state: "bad", problem: answer.problem } });
        }
      } catch {
        // No connection. Saying nothing beats claiming a name is free.
      }
    }, CHECK_AFTER_MS);
    return () => {
      dropped = true;
      clearTimeout(timer);
    };
  }, [handle]);

  /**
   * Worked out rather than stored. "Checking" is simply "we have no answer about
   * this exact handle yet", which is true both while waiting for the server and
   * in the moment after a keystroke. Storing it would mean setting state the
   * instant the effect runs, which causes a second render for something already
   * knowable from what we have.
   */
  const availability: Availability =
    handle.length === 0
      ? { state: "idle" }
      : checked?.username === handle
        ? checked.answer
        : { state: "checking" };

  const ready =
    name.trim().length >= 2 && area.trim().length > 0 && availability.state === "free" && !saving;

  async function create() {
    setSaving(true);
    setRefused(null);
    try {
      const response = await fetch("/v1/businesses", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, username: handle, category, area }),
      });
      if (response.ok) {
        router.push("/business");
        router.refresh();
        return;
      }
      const body: unknown = await response.json().catch(() => null);
      const error = (body as { error?: string } | null)?.error;
      // The one that can happen to a careful person: it was free while they were
      // typing and gone by the time they tapped.
      setRefused(
        error === "username-taken"
          ? "Somebody took that name just now. Try another."
          : "That did not save. Check the details and try again.",
      );
      if (error === "username-taken") {
        setChecked({ username: handle, answer: { state: "taken" } });
      }
    } catch {
      setRefused("No connection. Try again.");
    }
    setSaving(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-semibold">Business name</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Auntie Esi's Kitchen"
          autoComplete="off"
          maxLength={60}
          className="min-h-14 rounded-2xl bg-cream px-4 text-[17px] outline-none placeholder:text-muted"
        />
        <span className="text-[13px] leading-snug text-muted">
          What customers will see. You can change this later.
        </span>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-semibold">Your Plazed link</span>
        <span className="flex min-h-14 items-center gap-1 rounded-2xl bg-cream px-4 text-[17px]">
          <span className="shrink-0 text-muted">plazed.store/@</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="auntieesis"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={USERNAME_MAX + 1}
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
          />
          {availability.state === "checking" ? (
            <Loader aria-hidden className="size-5 shrink-0 animate-spin text-muted" />
          ) : null}
          {availability.state === "free" ? (
            <Check aria-hidden className="size-5 shrink-0 text-accent" />
          ) : null}
          {availability.state === "taken" || availability.state === "bad" ? (
            <X aria-hidden className="size-5 shrink-0 text-brand" />
          ) : null}
        </span>
        <span
          className={`text-[13px] leading-snug ${
            availability.state === "taken" || availability.state === "bad"
              ? "text-brand"
              : "text-muted"
          }`}
        >
          {availability.state === "taken"
            ? "Taken. Try another."
            : availability.state === "bad"
              ? problemLine(availability.problem)
              : "This is the link you share, so choose carefully. It cannot be changed later."}
        </span>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-semibold">What kind of food</span>
        <input
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="Chop bar, waakye, pizza"
          autoComplete="off"
          maxLength={40}
          className="min-h-14 rounded-2xl bg-cream px-4 text-[17px] outline-none placeholder:text-muted"
        />
        <span className="text-[13px] leading-snug text-muted">
          Helps customers find you in search.
        </span>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-semibold">Where you are</span>
        <input
          value={area}
          onChange={(event) => setArea(event.target.value)}
          placeholder="East Legon"
          autoComplete="off"
          maxLength={60}
          className="min-h-14 rounded-2xl bg-cream px-4 text-[17px] outline-none placeholder:text-muted"
        />
        <span className="text-[13px] leading-snug text-muted">
          The area you cook from, so customers know how far you are.
        </span>
      </label>

      {refused ? <p className="text-[15px] leading-snug text-brand">{refused}</p> : null}

      <button
        type="button"
        onClick={create}
        disabled={!ready}
        className="min-h-14 w-full rounded-full bg-brand text-[17px] font-semibold text-white disabled:bg-line disabled:text-muted"
      >
        {saving ? "Creating" : "Create business"}
      </button>

      <p className="text-[13px] leading-snug text-muted">
        Nothing goes live yet. You add your menu next, and choose when to open.
      </p>
    </div>
  );
}
