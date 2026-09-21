import type { Metadata } from "next";
import { BirthdayStep } from "@/components/signin/birthday-step";

export const metadata: Metadata = { title: "Your birthday" };

export default function BirthdayPage() {
  return <BirthdayStep />;
}
