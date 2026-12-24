import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ & Recovery Policies",
  description:
    "Frequently asked questions about reporting lost or found items, proof-of-ownership verification, privacy protections, and deploying Retrieve for your school or organization.",
  alternates: { canonical: "/faq" },
};

export default function FaqLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
