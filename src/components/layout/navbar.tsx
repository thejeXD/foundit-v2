"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { RetrieveLogo } from "@/components/brand/retrieve-logo";
import { Button, Badge } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { cn, getInitials } from "@/lib/utils";

const PUBLIC_LINKS = [
  { href: "/items", label: "Browse Catalog" },
  { href: "/about", label: "How It Works" },
  { href: "/faq", label: "FAQ" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { currentUser, unreadCount, logout, hydrated } = useRetrieveStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStaffOrAdmin =
    currentUser?.role === "staff" || currentUser?.role === "admin";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link href="/" className="shrink-0">
            <RetrieveLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {PUBLIC_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-surface-subtle text-foreground"
                      : "text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            {hydrated && currentUser && (
              <Link
                href="/dashboard"
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  pathname.startsWith("/dashboard")
                    ? "bg-surface-subtle text-foreground"
                    : "text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground"
                )}
              >
                Workspace
              </Link>
            )}
            {hydrated && isStaffOrAdmin && (
              <Link
                href="/admin"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  pathname.startsWith("/admin")
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                    : "text-blue-600 dark:text-blue-400 hover:bg-blue-50/70 dark:hover:bg-blue-950/40"
                )}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {currentUser.role === "admin" ? "Admin Console" : "Staff Desk"}
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle color theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Sun className="h-4 w-4 hidden dark:block" />
            <Moon className="h-4 w-4 block dark:hidden" />
          </Button>

          {hydrated && currentUser ? (
            <>
              <Link
                href="/inbox"
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-subtle hover:text-foreground transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>

              <Link href="/submit" className="hidden sm:inline-flex">
                <Button size="sm" variant="primary">
                  <Plus className="h-3.5 w-3.5" />
                  Report Item
                </Button>
              </Link>

              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 hover:bg-surface-subtle transition-colors"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white dark:bg-blue-600">
                  {getInitials(currentUser.firstName, currentUser.lastName)}
                </span>
                <span className="text-xs font-medium text-foreground max-w-[100px] truncate">
                  {currentUser.firstName}
                </span>
                {currentUser.role !== "user" && (
                  <Badge
                    variant={currentUser.role === "admin" ? "admin" : "staff"}
                    className="px-1.5 py-0 text-[10px] uppercase"
                  >
                    {currentUser.role}
                  </Badge>
                )}
              </Link>

              <Button
                variant="ghost"
                size="icon"
                title="Sign out"
                aria-label="Sign out"
                onClick={() => {
                  logout();
                  toast.info("Signed out to Guest view.");
                  router.push("/");
                }}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="dark" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-subtle"
              >
                {link.label}
              </Link>
            ))}
            {currentUser ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-subtle"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  My Workspace
                </Link>
                <Link
                  href="/submit"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-blue-50 dark:hover:bg-blue-950/40"
                >
                  <Plus className="h-4 w-4" />
                  Report Lost or Found Item
                </Link>
                {isStaffOrAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-surface-subtle"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {currentUser.role === "admin" ? "Admin Console" : "Staff Desk"}
                  </Link>
                )}
              </>
            ) : (
              <div className="mt-2 flex gap-2 pt-2 border-t border-border">
                <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link href="/signup" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="dark" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
