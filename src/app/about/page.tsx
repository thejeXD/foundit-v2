import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Lock, MessageSquare, ShieldCheck, Sparkles } from "lucide-react";
import { PublicLayout } from "@/components/layout/public-layout";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <Badge variant="active">About Retrieve</Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            From academic capstone to modern recovery platform
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            <strong>Retrieve</strong> is the V2 modernization of an earlier PHP/XAMPP
            mini-capstone (Foundit). It demonstrates how a campus Lost &amp; Found
            system should be architected with clean UX, verified ownership claims,
            privacy-safe moderation, and strict role-based boundaries.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          <Card className="p-6">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="mt-3 text-base font-semibold text-foreground">
              Photo-First Catalog
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Replaces clunky HTML tables with instant keyword search, normalized
              campus zones, and clean grid/list views.
            </p>
          </Card>

          <Card className="p-6">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="mt-3 text-base font-semibold text-foreground">
              Verified Claim Lifecycle
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Structured pending → approved → handed-over flow with proof-of-ownership
              verification instead of unsecured inbox blasts.
            </p>
          </Card>

          <Card className="p-6">
            <Lock className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h2 className="mt-3 text-base font-semibold text-foreground">
              Privacy &amp; Role Discipline
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Keeps poster emails hidden, protects moderation reporters from retaliation,
              and enforces clear Staff vs. Admin boundaries.
            </p>
          </Card>
        </div>

        <Card className="mt-10 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-foreground">
            Key Improvements Over Foundit V1
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm text-muted-foreground">
            {[
              "Dedicated Claims Desk with proof-of-ownership verification",
              "Real Staff/Admin Moderation Queue for flagged listings",
              "Normalized categories & campus locations (no duplicate option values)",
              "Fuzzy opposite-type match alerts with accurate deep links",
              "XSS-safe structured notifications instead of stored HTML strings",
              "Interactive localStorage showcase mode for instant portfolio demos",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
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

        {/* Credits & Capstone Support */}
        <Card className="mt-6 border-blue-200/80 bg-blue-50/40 p-6 sm:p-8 dark:border-blue-900/60 dark:bg-blue-950/20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Credits &amp; Inquiries
              </p>
              <h2 className="mt-1 text-lg font-bold text-foreground">
                Crafted by WolfBuilds
              </h2>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                Working on your own capstone project or need a modern full-stack
                build, backend integration, or UI overhaul? Feel free to reach
                out.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="https://wolfbuilds.xyz/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="dark" size="sm">
                  wolfbuilds.xyz
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </a>
              <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground">
                <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />
                <span>Discord:</span>
                <span className="font-mono font-semibold">greywolfxd</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
