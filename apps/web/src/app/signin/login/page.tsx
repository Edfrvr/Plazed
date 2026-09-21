import type { Metadata } from "next";
import { ContactStep } from "@/components/signin/contact-step";

export const metadata: Metadata = { title: "Log in" };

export default function LogInPage() {
  return <ContactStep mode="login" />;
}
