import type { Metadata } from "next";
import { UsernameStep } from "@/components/signin/username-step";

export const metadata: Metadata = { title: "Your username" };

export default function UsernamePage() {
  return <UsernameStep />;
}
