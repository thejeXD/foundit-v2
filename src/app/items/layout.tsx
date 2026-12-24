import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse Lost & Found Catalog",
  description:
    "Search active lost and found items by keyword, reference code, category, or campus building zone with instant filtering.",
  alternates: { canonical: "/items" },
};

export default function ItemsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
