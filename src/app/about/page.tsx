"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Layers,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/public-layout";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const PILLARS = [
  {
    id: "architecture",
    label: "Architecture",
    icon: Layers,
    v1Title: "Foundit V1 (2nd-Yr Mini-System)",
    v1Points: [
      "Procedural PHP scripts coupled to local XAMPP (C:\\xampp\\htdocs\\FoundIT)",
      "Copy-pasted sidebars, headers, and auth checks across 18 raw HTML files",
      "Schema lived only as SQL snippets in README.md with zero migrations",
    ],
    v2Title: "Retrieve V2 (Modernized)",
    v2Points: [
      "Next.js 16 App Router + React 19 + strict TypeScript with modular layouts",
      "Decoupled localStorage showcase store ready to swap cleanly to Supabase + RLS",
      "Zero-config 1-click Vercel deployment with custom cross-device branding",
    ],
  },
  {
    id: "claims",
    label: "Claims & Matching",
    icon: ShieldCheck,
    v1Title: "Foundit V1 (2nd-Yr Mini-System)",
    v1Points: [
      "Claiming only sent an inbox blast — no claim status or proof verification",
      "Duplicate check used SQL LIKE '%id=1%', blocking other users & colliding IDs",
      "Match notification linked the other user back to their own listing by mistake",
    ],
    v2Title: "Retrieve V2 (Modernized)",
    v2Points: [
      "Dedicated Claims Lifecycle (Pending → Approved → Completed / Rejected)",
      "Per-user claim uniqueness with private proof-of-ownership review",
      "Fuzzy opposite-type matching by category, zone & keywords with accurate deep links",
    ],
  },
  {
    id: "security",
    label: "Security & RBAC",
    icon: Lock,
    v1Title: "Foundit V1 (2nd-Yr Mini-System)",
    v1Points: [
      "Admin stats & activity logs had zero authentication; users API returned hashes",
      "Staff vs. Admin role hierarchy was enforced only in client-side JS",
      "Reporting an item revealed the reporter's full name & email to the item poster",
    ],
    v2Title: "Retrieve V2 (Modernized)",
    v2Points: [
      "Enforced User < Staff < Admin boundaries with zero credential exposure",
      "Dedicated Staff Moderation Queue with reporter identity strictly hidden from posters",
      "XSS-safe structured notifications (zero raw HTML stored in inbox messages)",
    ],
  },
  {
    id: "ux",
    label: "UI/UX & Motion",
    icon: Sparkles,
    v1Title: "Foundit V1 (2nd-Yr Mini-System)",
    v1Points: [
      "Basic HTML table catalog with no keyword search and broken select values",
      "Dead hero CTAs (/public/lost.html 404) and unoptimized 2.58 MB hero PNG",
      "Native OS datepickers, raw alert() popups, and zero mobile sidebar support",
    ],
    v2Title: "Retrieve V2 (Modernized)",
    v2Points: [
      "Photo-first Grid/List catalog with instant search, normalized filters & skeletons",
      "Custom animated dropdowns, custom date-time picker, and tactile spring modals",
      "Light/Dark theme toggle, responsive mobile drawers, and interactive role switcher",
    ],
  },
] as const;

export default function AboutPage() {
  const [activePillar, setActivePillar] = useState<string>("architecture");
  const current =
    PILLARS.find((p) => p.id === activePillar) ?? PILLARS[0];

  const copyDiscord = async () => {
    try {
      await navigator.clipboard.writeText("greywolfxd");
      toast.success("Copied Discord handle: greywolfxd");
    } catch {
      toast.info("Discord handle: greywolfxd");
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="max-w-2xl"
        >
          <Badge variant="active">About Retrieve · Foundit V2</Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            From 2nd-year mini-system to modern recovery platform
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            <strong>Retrieve</strong> is the full V2 overhaul of my 2nd-year
            college mini-capstone (
            <a
              href="https://github.com/thejeXD/founditweb"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              founditweb
            </a>
            ). Explore each pillar below to compare what changed from the
            original PHP/XAMPP build to this interactive TypeScript showcase.
          </p>
        </motion.div>

        {/* Interactive Feature Highlights */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              color: "text-primary bg-blue-50 dark:bg-blue-950/50",
              title: "Photo-First Catalog",
              desc: "Instant keyword search, normalized campus zones, custom animated dropdowns, and Grid/List views.",
              href: "/items",
            },
            {
              icon: ShieldCheck,
              color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50",
              title: "Verified Claim Lifecycle",
              desc: "Structured pending → approved → handed-over workflow with private proof-of-ownership checks.",
              href: "/claims",
            },
            {
              icon: Lock,
              color: "text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/50",
              title: "Privacy & Role Discipline",
              desc: "Hides poster emails, protects moderation reporters, and enforces clear Staff vs. Admin boundaries.",
              href: "/admin/reports",
            },
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx, duration: 0.3 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.99 }}
              >
                <Link href={feat.href} className="block h-full">
                  <Card interactive className="h-full p-6 group">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110",
                        feat.color
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="mt-4 flex items-center justify-between text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                      {feat.title}
                      <ArrowUpRight className="h-4 w-4 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {feat.desc}
                    </p>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive V1 vs V2 Modernization Explorer */}
        <Card className="mt-10 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Interactive Audit Breakdown
              </p>
              <h2 className="mt-1 text-xl font-bold text-foreground">
                What Changed: Foundit V1 vs. Retrieve V2
              </h2>
            </div>

            {/* Interactive Pillar Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                const active = pillar.id === activePillar;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillar(pillar.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer active:scale-95",
                      active
                        ? "bg-primary text-white shadow-xs"
                        : "border border-border bg-background text-muted-foreground hover:border-slate-300 dark:hover:border-slate-700 hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {pillar.label}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              {/* Legacy V1 */}
              <div className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-5 dark:border-rose-900/50 dark:bg-rose-950/20">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  <AlertTriangle className="h-4 w-4" />
                  {current.v1Title}
                </div>
                <ul className="mt-3 space-y-2.5 text-sm text-foreground/85">
                  {current.v1Points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Modern V2 */}
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {current.v2Title}
                </div>
                <ul className="mt-3 space-y-2.5 text-sm text-foreground/90">
                  {current.v2Points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-6">
            <Link href="/items">
              <Button variant="primary">
                Explore Live Catalog
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/admin">
              <Button variant="outline">Inspect Admin Console</Button>
            </Link>
          </div>
        </Card>

        {/* Schools, Organizations & Capstone Deployments */}
        <Card
          interactive
          className="mt-6 border-blue-200/80 bg-blue-50/40 p-6 sm:p-8 dark:border-blue-900/60 dark:bg-blue-950/20"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                For Schools, Organizations &amp; Capstone Teams
              </p>
              <h2 className="text-xl font-bold text-foreground">
                Want Retrieve deployed for your campus or organization?
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Crafted by <strong>WolfBuilds</strong>. Whether you&apos;re a
                school, university student affairs desk, corporate office, hotel,
                or event venue looking for a branded production Lost &amp; Found
                system (with live PostgreSQL, institutional login, and email
                alerts) — reach out anytime.
              </p>
              <div className="flex flex-wrap gap-2 pt-1 text-xs text-muted-foreground">
                {[
                  "Custom School/Org Branding",
                  "Supabase / PostgreSQL Backend",
                  "Institutional Email & SSO",
                  "Dedicated Staff Desk Setup",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-border bg-surface px-2.5 py-1 font-medium text-foreground/85"
                  >
                    ✓ {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="https://wolfbuilds.xyz/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="dark" size="sm">
                  Request via wolfbuilds.xyz
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </a>
              <button
                type="button"
                onClick={copyDiscord}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/50 hover:bg-surface-subtle transition-all cursor-pointer active:scale-95"
              >
                <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />
                <span>Discord:</span>
                <span className="font-mono font-semibold">greywolfxd</span>
                <Copy className="h-3 w-3 text-muted-foreground" />
              </button>
            </div>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
