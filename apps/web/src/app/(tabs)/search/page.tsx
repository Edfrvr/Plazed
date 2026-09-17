import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return <PageHeader title="Search" />;
}
