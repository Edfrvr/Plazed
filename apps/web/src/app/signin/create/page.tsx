import type { Metadata } from "next";
import { ContactStep } from "@/components/signin/contact-step";

export const metadata: Metadata = { title: "Create account" };

export default function CreateAccountPage() {
  return <ContactStep mode="create" />;
}
