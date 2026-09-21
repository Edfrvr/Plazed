import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NameStep } from "@/components/signin/name-step";
import { currentAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Your name" };

/**
 * Setup belongs to a signed-in customer. Reached cold, by a shared link or a
 * reopened tab, it starts again rather than letting them fill the screen in and
 * fail on the save.
 */
export default async function NamePage() {
  if (!(await currentAccount())) redirect("/signin");
  return <NameStep />;
}
