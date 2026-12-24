"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Copy, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { RetrieveLogo } from "@/components/brand/retrieve-logo";

export function Footer() {
  const copyDiscord = async () => {
    try {
      await navigator.clipboard.writeText("greywolfxd");
      toast.success("Copied Discord handle: greywolfxd");
    } catch {
      toast.info("Discord handle: greywolfxd");
    }
  };

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <RetrieveLogo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Lost things, reliably returned. A modern Lost &amp; Found management
              platform rebuilt with Next.js, TypeScript, and verified recovery
              workflows.
            </p>

            {/* Creator Credits & School/Org Inquiry Box */}
            <div className="mt-5 max-w-sm rounded-xl border border-border bg-background/80 p-3.5">
              <p className="text-xs font-semibold text-foreground">
                Want this for your school, organization, or capstone?
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Available for branded campus &amp; organization deployments with
                live backend, SSO, and custom zones.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href="https://wolfbuilds.xyz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors"
                >
                  wolfbuilds.xyz
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={copyDiscord}
                  title="Click to copy Discord username"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-subtle transition-colors cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />
                  <span className="font-mono">greywolfxd</span>
                  <Copy className="h-3 w-3 text-muted-foreground" />
                </button>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 md:col-start-7">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/items" className="hover:text-foreground transition-colors">
                  Browse Catalog
                </Link>
              </li>
              <li>
                <Link href="/submit" className="hover:text-foreground transition-colors">
                  Report Lost / Found
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-foreground transition-colors">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-foreground transition-colors">
                  Staff &amp; Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Resources
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-foreground transition-colors">
                  FAQ &amp; Policies
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground transition-colors">
                  Demo Sign In
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-foreground transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Credits
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <a
                  href="https://wolfbuilds.xyz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  WolfBuilds
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={copyDiscord}
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer"
                >
                  Discord: <span className="font-mono text-xs">greywolfxd</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} Retrieve · Crafted by{" "}
            <a
              href="https://wolfbuilds.xyz/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground hover:text-primary transition-colors"
            >
              WolfBuilds
            </a>{" "}
            (Discord: <span className="font-mono text-foreground">greywolfxd</span>)
          </p>
          <p>
            Wish to acquire or build your own system?{" "}
            <a
              href="https://wolfbuilds.xyz/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              wolfbuilds.xyz ↗
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
