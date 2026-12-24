"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/public-layout";
import { ItemCard } from "@/components/items/item-card";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";

export default function HomePage() {
  const router = useRouter();
  const { state, switchDemoUser } = useRetrieveStore();
  const [heroQuery, setHeroQuery] = useState("");

  const publicItems = useMemo(
    () =>
      state.items.filter(
        (i) => i.status === "active" || i.status === "claimed" || i.status === "resolved"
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
    return { activeFound, activeLost, resolved, openClaims };
  }, [state.items, state.claims]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    router.push(q ? `/items?q=${encodeURIComponent(q)}` : "/items");
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.09),_transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.16),_transparent_58%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="active" className="mb-5 px-3 py-1 text-xs">
              <Sparkles className="h-3 w-3" />
              Foundit V2 · Reimagined as Retrieve
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Lost things,{" "}
              <span className="text-primary">reliably returned.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              A structured Lost &amp; Found hub for modern campuses and shared spaces.
              Search verified finds in seconds, match lost reports automatically,
              and confirm ownership with zero inbox chaos.
            </p>

            {/* Instant Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search AirPods, bottle, wallet, Library, RTV-1048..."
                  className="h-12 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 rounded-xl px-6">
                Search Catalog
              </Button>
            </form>

            {/* Primary Actions (Fixing V1's dead CTA links!) */}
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
          </div>

          {/* Live Metrics Strip */}
          <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-xl border border-border bg-background/80 p-4 text-center">
              <p className="font-display text-2xl font-bold text-foreground">
                {stats.activeFound}
              </p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                Active Found Items
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/80 p-4 text-center">
              <p className="font-display text-2xl font-bold text-foreground">
                {stats.activeLost}
              </p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                Open Lost Reports
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/80 p-4 text-center">
              <p className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {stats.resolved}
              </p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                Verified Returns
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/80 p-4 text-center">
              <p className="font-display text-2xl font-bold text-primary">
                {stats.openClaims}
              </p>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                Claims in Review
              </p>
            </div>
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

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* How Retrieve Works */}
      <section className="border-y border-border bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Recovery Workflow
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built for verified handover, not guesswork
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <UploadCloud className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">
                1. Log with structured details
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Report a lost or found item with normalized categories, exact
                campus zones, custody desk info, and optional photo upload.
              </p>
            </Card>

            <Card className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">
                2. Smart matching &amp; proof of ownership
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Retrieve automatically alerts potential matches. Claimants submit
                private identifying details (serial numbers, stickers, contents)
                for review.
              </p>
            </Card>

            <Card className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-foreground">
                3. Staff moderation &amp; full audit trail
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Dedicated Staff Claims Desk, privacy-safe Moderation Queue for
                flagged listings, role-based access control, and unified audit logs.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Interactive Portfolio / Capstone Explorer CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-border bg-slate-900 px-6 py-12 text-white sm:px-12 dark:bg-slate-900/90">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Interactive Showcase · No Database Needed
              </div>
              <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                Explore every perspective in one click
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                Test the complete Lost &amp; Found lifecycle — submit a listing,
                file an ownership claim as Maya, verify it at the Staff Desk as
                Claire, or audit system roles as Admin Devon.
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
        </div>
      </section>
    </PublicLayout>
  );
}
