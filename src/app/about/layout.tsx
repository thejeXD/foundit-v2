import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How It Works — For Schools & Organizations",
  description:
    "See how Retrieve (Foundit V2) modernizes campus and organizational Lost & Found operations with verified claims, moderation queues, and custom deployments by WolfBuilds.",
  alternates: { canonical: "/about" },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
