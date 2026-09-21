import type { Metadata } from "next";
import { NameStep } from "@/components/signin/name-step";

export const metadata: Metadata = { title: "Your name" };

export default function NamePage() {
  return <NameStep />;
}
