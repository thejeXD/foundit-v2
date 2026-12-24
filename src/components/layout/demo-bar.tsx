"use client";

import React from "react";
import { RotateCcw, Shield, Sparkles, User as UserIcon, UserCheck, Eye } from "lucide-react";
import { toast } from "sonner";
import { useRetrieveStore } from "@/context/store-context";
import { cn } from "@/lib/utils";

const DEMO_ROLES = [
  { id: null, label: "Guest", short: "Guest", icon: Eye },
  { id: "usr-maya", label: "Maya (User)", short: "User", icon: UserIcon },
  { id: "usr-claire", label: "Claire (Staff)", short: "Staff", icon: UserCheck },
  { id: "usr-devon", label: "Devon (Admin)", short: "Admin", icon: Shield },
] as const;

export function DemoBar() {
  const { currentUser, switchDemoUser, resetDemoData, hydrated } =
    useRetrieveStore();

  const activeId = hydrated ? currentUser?.id ?? null : "usr-maya";

  return (
    <div className="w-full border-b border-border bg-slate-950 text-slate-100 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs sm:px-6">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2 py-0.5 text-[11px] font-semibold text-blue-300 border border-blue-400/25">
            <Sparkles className="h-3 w-3" />
            Showcase Mode
          </span>
          <span className="hidden md:inline text-slate-400">
            Interactive client-side demo · Built by{" "}
            <a
              href="https://wolfbuilds.xyz/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-200 underline decoration-slate-600 underline-offset-2 hover:text-white transition-colors"
            >
              wolfbuilds.xyz
            </a>{" "}
            (Discord: <span className="font-mono text-slate-200">greywolfxd</span>)
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="hidden sm:inline text-slate-400 mr-1">
            Switch Role:
          </span>
          <div className="inline-flex items-center rounded-lg bg-slate-900/90 dark:bg-slate-950/80 p-0.5 border border-slate-800">
            {DEMO_ROLES.map((r) => {
              const Icon = r.icon;
              const isActive = activeId === r.id;
              return (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => {
                    switchDemoUser(r.id);
                    toast.info(
                      r.id
                        ? `Switched demo session to ${r.label}`
                        : "Switched to Guest (signed-out view)"
                    );
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-300 hover:text-white hover:bg-slate-800"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span className="hidden sm:inline">{r.label}</span>
                  <span className="sm:hidden">{r.short}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              toast.success("Demo data reset to initial showcase state.");
            }}
            title="Reset all demo data to defaults"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
