import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const SITE_URL = "https://foundit-v2.vercel.app";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#090d16" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Retrieve (Foundit V2) — Lost & Found Management System for Schools & Organizations",
    template: "%s | Retrieve",
  },
  description:
    "Lost things, reliably returned. A modern Lost & Found management platform for schools, universities, offices, and venues — featuring photo-first search, smart matching, verified ownership claims, and a Staff & Admin moderation console.",
  keywords: [
    "Lost and Found Management System",
    "Campus Lost and Found Software",
    "School Lost and Found Portal",
    "University Lost and Found Web App",
    "Organization Lost and Found System",
    "Foundit V2",
    "Retrieve Lost and Found",
    "Capstone Project Showcase",
    "Next.js TypeScript Lost and Found",
    "WolfBuilds",
  ],
  authors: [{ name: "WolfBuilds (thejeXD)", url: "https://wolfbuilds.xyz/" }],
  creator: "WolfBuilds",
  publisher: "WolfBuilds",
  applicationName: "Retrieve",
  category: "Productivity",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Retrieve (Foundit V2)",
    title: "Retrieve — Modern Lost & Found Management System",
    description:
      "Search verified finds in seconds, match lost reports automatically, and confirm ownership with a full Staff Claims Desk & Moderation Console. Ready for campuses & organizations.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Retrieve (Foundit V2) — Lost & Found Management System",
    description:
      "Modern Lost & Found platform for schools, campuses, and organizations. Interactive showcase crafted by WolfBuilds.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon", sizes: "64x64", type: "image/png" },
    ],
    shortcut: "/icon.svg",
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Retrieve",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Retrieve (Foundit V2)",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description:
    "Modern Lost and Found Management System for schools, universities, offices, and venues with photo-first catalog search, automatic matching, verified ownership claims, and role-based moderation.",
  author: {
    "@type": "Organization",
    name: "WolfBuilds",
    url: "https://wolfbuilds.xyz/",
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    description: "Interactive live showcase; custom school & organization deployments available via WolfBuilds.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${plusJakarta.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
