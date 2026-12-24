"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Search,
  Sparkles,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/public-layout";
import { ItemCard } from "@/components/items/item-card";
import { HeroFloatingItems } from "@/components/home/hero-floating-items";
import { InteractiveWorkflow } from "@/components/home/interactive-workflow";
import { CatalogGridSkeleton } from "@/components/ui/skeletons";
import { Badge, Button } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";

export default function HomePage() {
  const router = useRouter();
  const { state, hydrated, switchDemoUser } = useRetrieveStore();
  const [heroQuery, setHeroQuery] = useState("");

  const publicItems = useMemo(
    () =>
      state.items.filter(
        (i) =>
          i.status === "active" ||
          i.status === "claimed" ||
          i.status === "resolved"
      ),
    [state.items]
  );

  const featuredItems = useMemo(
    () =>
      publicItems
        .filter((i) => i.status === "active" || i.status === "claimed")
        .slice(0, 6),
    [publicItems]
  );

  const stats = useMemo(() => {
    const activeFound = state.items.filter(
      (i) => i.type === "found" && i.status === "active"
    ).length;
    const activeLost = state.items.filter(
      (i) => i.type === "lost" && i.status === "active"
    ).length;
    const resolved = state.items.filter((i) => i.status === "resolved").length;
    const openClaims = state.claims.filter((c) => c.status === "pending").length;
    return [
      {
        label: "Active Found Items",
        value: activeFound,
        href: "/items?type=found",
        color: "text-foreground",
      },
      {
        label: "Open Lost Reports",
        value: activeLost,
        href: "/items?type=lost",
        color: "text-foreground",
      },
      {
        label: "Verified Returns",
        value: resolved,
        href: "/items",
        color: "text-emerald-600 dark:text-emerald-400",
      },
      {
        label: "Claims in Review",
        value: openClaims,
        href: "/claims",
        color: "text-primary",
      },
    ];
  }, [state.items, state.claims]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    router.push(q ? `/items?q=${encodeURIComponent(q)}` : "/items");
  };

  return (
    <PublicLayout>
      {/* Hero Section with Interactive Floating Items */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.10),_transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.18),_transparent_58%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
          <HeroFloatingItems />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 mx-auto max-w-2xl text-center"
          >
            <Badge
              variant="active"
              className="mb-5 px-3 py-1 text-xs shadow-2xs"
            >
              <Sparkles className="h-3 w-3" />
              Foundit V2 · Reimagined as Retrieve
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Lost things,{" "}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-sky-400">
                reliably returned.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              A structured Lost &amp; Found hub for modern campuses and shared spaces.
              Search verified finds in seconds, match lost reports automatically,
              and confirm ownership with zero inbox chaos.
            </p>

            {/* Instant Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1 group">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search AirPods, bottle, wallet, Library, RTV-1048..."
                  className="h-12 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm text-foreground shadow-xs placeholder:text-muted-foreground transition-all hover:border-slate-400 dark:hover:border-slate-600 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 rounded-xl px-6">
                Search Catalog
              </Button>
            </form>

            {/* Primary Actions */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link href="/items?type=found">
                <Button variant="outline" size="md">
                  Browse Found Items
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/submit?type=lost">
                <Button variant="dark" size="md">
                  Report a Lost Item
                </Button>
              </Link>
              <Link href="/submit?type=found">
                <Button variant="ghost" size="md">
                  Turn In a Found Item
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Interactive Clickable Metrics Strip */}
          <div className="relative z-20 mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + idx * 0.06, duration: 0.35 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href={stat.href}
                  className="group block rounded-xl border border-border bg-background/85 p-4 text-center backdrop-blur-xs transition-all hover:border-primary/50 hover:shadow-md hover:shadow-blue-500/10"
                >
                  <p className={`font-display text-2xl font-bold ${stat.color}`}>
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    {stat.label}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Listings Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Live Feed
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Recently reported across campus
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Browse publicly verified listings. Contact details stay protected
              until ownership proof is approved.
            </p>
          </div>
          <Link href="/items">
            <Button variant="outline">
              View All Listings
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-8">
          {!hydrated ? (
            <CatalogGridSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredItems.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                >
                  <ItemCard item={item} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Recovery Workflow Stepper */}
      <section className="border-y border-border bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InteractiveWorkflow />
        </div>
      </section>

      {/* Interactive Portfolio / Capstone Explorer CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.35 }}
          className="rounded-3xl border border-border bg-slate-900 px-6 py-12 text-white sm:px-12 dark:bg-slate-900/90"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Ready for Schools, Offices &amp; Campuses
              </div>
              <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                Explore every role — or deploy it for your organization
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                Test the full Lost &amp; Found lifecycle right now as User, Staff,
                or Admin. Want a branded production version for your school,
                office, or event venue? Reach out via{" "}
                <a
                  href="https://wolfbuilds.xyz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-300 underline underline-offset-2 hover:text-white"
                >
                  wolfbuilds.xyz
                </a>{" "}
                or Discord <span className="font-mono text-white">greywolfxd</span>.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              <Link
                href="/dashboard"
                onClick={() => switchDemoUser("usr-maya")}
                className="w-full"
              >
                <Button variant="primary" size="lg" className="w-full justify-between">
                  Open User Workspace (Maya)
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link
                href="/admin"
                onClick={() => switchDemoUser("usr-devon")}
                className="w-full"
              >
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full justify-between border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
                >
                  Open Admin Console (Devon)
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </PublicLayout>
  );
}
