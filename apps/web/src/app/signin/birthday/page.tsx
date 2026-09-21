import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BirthdayStep } from "@/components/signin/birthday-step";
import { currentAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Your birthday" };

export default async function BirthdayPage() {
  if (!(await currentAccount())) redirect("/signin");
  return <BirthdayStep />;
}
