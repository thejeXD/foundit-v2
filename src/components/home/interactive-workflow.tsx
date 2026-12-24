"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  FileCheck2,
  MapPin,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const STAGES = [
  {
    step: 1,
    short: "Logged",
    title: "1. Log with structured details",
    description:
      "A finder reports the item with a clean photo, normalized category, exact building zone, and custody desk info.",
    icon: UploadCloud,
    statusLabel: "Active · Listed",
    statusVariant: "active" as const,
    previewBadge: "Just logged · Main Library Desk",
    previewDetail:
      "Normalized as Electronics · Main Library (3rd Floor North Wing). Contact email stays hidden from public view.",
    ctaLabel: "Try Reporting an Item",
    ctaHref: "/submit",
    accent: "text-blue-600 dark:text-blue-400",
    bgTint: "bg-blue-50 dark:bg-blue-950/50",
  },
  {
    step: 2,
    short: "Matched",
    title: "2. Automatic smart matching",
    description:
      "Retrieve compares opposite-type reports by category, zone, and keywords — firing deep-linked match alerts immediately.",
    icon: Sparkles,
    statusLabel: "94% Match Alert",
    statusVariant: "claimed" as const,
    previewBadge: "Match Alert Sent to Inbox",
    previewDetail:
      "Opposite-type match detected for 'AirPods Pro (2nd Gen)'. Both parties receive an XSS-safe notification with 1-click item preview.",
    ctaLabel: "Inspect Inbox Alerts",
    ctaHref: "/inbox",
    accent: "text-amber-600 dark:text-amber-400",
    bgTint: "bg-amber-50 dark:bg-amber-950/50",
  },
  {
    step: 3,
    short: "Verified",
    title: "3. Private proof-of-ownership review",
    description:
      "The claimant submits private identifying details (engraving, serial digits, carabiner clip) for Staff or finder approval.",
    icon: FileCheck2,
    statusLabel: "Proof Verified",
    statusVariant: "staff" as const,
    previewBadge: "Verified by Claire Mendoza (Staff)",
    previewDetail:
      "Proof matched: 'Silicone matte charcoal case with brushed silver carabiner clip & custom AirPods pairing name.' Approved for desk pickup.",
    ctaLabel: "Open Claims Desk",
    ctaHref: "/admin/claims",
    accent: "text-sky-600 dark:text-sky-400",
    bgTint: "bg-sky-50 dark:bg-sky-950/50",
  },
  {
    step: 4,
    short: "Returned",
    title: "4. Confirmed handover & audit trail",
    description:
      "Physical pickup is confirmed with Campus ID. Status flips to Returned and an immutable entry is written to the Audit Log.",
    icon: ShieldCheck,
    statusLabel: "Safely Returned",
    statusVariant: "resolved" as const,
    previewBadge: "Case Closed · Logged to Audit Trail",
    previewDetail:
      "Item RTV-1048 handed over to verified student. Listing closed to new claims and recorded permanently under Admin Audit Logs.",
    ctaLabel: "View Audit Log",
    ctaHref: "/admin/audit",
    accent: "text-emerald-600 dark:text-emerald-400",
    bgTint: "bg-emerald-50 dark:bg-emerald-950/50",
  },
];

export function InteractiveWorkflow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STAGES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const stage = STAGES[activeIndex];
  const progressPercent = (activeIndex / (STAGES.length - 1)) * 100;
  const StageIcon = stage.icon;

  return (
    <div className="space-y-8">
      {/* Header + Autoplay Control */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Interactive Recovery Workflow
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Built for verified handover, not guesswork
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Click any stage below to see how an item moves from initial report to
            verified return.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-primary/50 hover:text-primary transition-colors cursor-pointer active:scale-95"
        >
          {autoPlay ? (
            <>
              <Pause className="h-3.5 w-3.5 text-primary" />
              Auto-Play On
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-primary" />
              Resume Auto-Play
            </>
          )}
        </button>
      </div>

      {/* Animated Progress Track */}
      <div className="relative pt-2">
        {/* Background Rail */}
        <div className="absolute left-6 right-6 top-7 hidden h-1 rounded-full bg-surface-subtle sm:block">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
          />
        </div>

        <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {STAGES.map((s, idx) => {
            const Icon = s.icon;
            const isActive = idx === activeIndex;
            const isCompleted = idx < activeIndex;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setAutoPlay(false);
                }}
                className={cn(
                  "group relative flex flex-col items-center rounded-2xl border p-4 text-center transition-all duration-200 cursor-pointer active:scale-[0.98]",
                  isActive
                    ? "border-primary bg-background shadow-md shadow-blue-500/10"
                    : "border-border bg-background/60 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-background"
                )}
              >
                <div
                  className={cn(
                    "relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-200",
                    isActive
                      ? "border-primary bg-primary text-white scale-110 shadow-md shadow-blue-500/30"
                      : isCompleted
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-border bg-surface text-muted-foreground group-hover:border-primary/50"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                  {isActive && (
                    <span className="absolute -inset-1.5 rounded-full border-2 border-primary/35 animate-ping" />
                  )}
                </div>

                <span className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Step 0{s.step}
                </span>
                <span
                  className={cn(
                    "mt-0.5 text-sm font-semibold transition-colors",
                    isActive ? "text-primary" : "text-foreground"
                  )}
                >
                  {s.short}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Interactive Stage Preview Card */}
      <Card className="overflow-hidden border-border bg-background/80 p-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage.step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:items-center sm:p-8"
          >
            {/* Explanation */}
            <div className="lg:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl",
                    stage.bgTint,
                    stage.accent
                  )}
                >
                  <StageIcon className="h-4.5 w-4.5" />
                </span>
                <Badge variant={stage.statusVariant}>{stage.statusLabel}</Badge>
              </div>
              <h3 className="text-xl font-bold text-foreground">
                {stage.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {stage.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <Link href={stage.ctaHref}>
                  <Button variant="primary" size="sm">
                    {stage.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActiveIndex((prev) => (prev + 1) % STAGES.length);
                    setAutoPlay(false);
                  }}
                >
                  Next Stage →
                </Button>
              </div>
            </div>

            {/* Simulated Live Item Card */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <div className="flex items-center gap-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/items/airpods.jpg"
                    alt="AirPods Pro demo preview"
                    className="h-16 w-16 shrink-0 rounded-xl object-cover border border-border"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-primary">
                        RTV-1048
                      </span>
                      <Badge variant={stage.statusVariant} className="text-[10px]">
                        {stage.statusLabel}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-foreground">
                      AirPods Pro (2nd Gen) in Matte Charcoal Case
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 text-primary" />
                      Main Library · 3rd Floor North Wing
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-border bg-surface-subtle/60 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    {stage.step === 4 ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Bell className="h-3.5 w-3.5 text-primary" />
                    )}
                    {stage.previewBadge}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {stage.previewDetail}
                  </p>
                </div>

                {/* Progress Dots */}
                <div className="mt-3.5 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Recovery progress</span>
                  <span className="font-mono font-semibold text-foreground">
                    {Math.round(((activeIndex + 1) / STAGES.length) * 100)}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    initial={false}
                    animate={{
                      width: `${((activeIndex + 1) / STAGES.length) * 100}%`,
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </Card>
    </div>
  );
}
