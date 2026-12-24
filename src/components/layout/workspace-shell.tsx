"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  FileCheck2,
  Flag,
  FolderKanban,
  LayoutDashboard,
  Lock,
  Menu,
  Package,
  PlusCircle,
  Search,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DemoBar } from "@/components/layout/demo-bar";
import { Navbar } from "@/components/layout/navbar";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { WorkspaceSkeleton } from "@/components/ui/skeletons";
import { useRetrieveStore } from "@/context/store-context";
import { cn, getInitials } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function WorkspaceShell({
  mode = "user",
  children,
}: {
  mode?: "user" | "admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { currentUser, unreadCount, state, switchDemoUser, hydrated } =
    useRetrieveStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openReportsCount = state.reports.filter(
    (r) => r.status === "open" || r.status === "reviewing"
  ).length;
  const pendingClaimsCount = state.claims.filter(
    (c) => c.status === "pending"
  ).length;

  const userNav: NavItem[] = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/submit", label: "Report Item", icon: PlusCircle },
    { href: "/my-items", label: "My Listings", icon: FolderKanban },
    { href: "/claims", label: "Claims", icon: FileCheck2 },
    { href: "/inbox", label: "Inbox", icon: Bell, badge: unreadCount },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  const adminNav: NavItem[] = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    {
      href: "/admin/claims",
      label: "Claims Desk",
      icon: FileCheck2,
      badge: pendingClaimsCount,
    },
    {
      href: "/admin/reports",
      label: "Moderation Queue",
      icon: Flag,
      badge: openReportsCount,
    },
    { href: "/admin/items", label: "All Listings", icon: Package },
    { href: "/admin/users", label: "Users & Roles", icon: Users },
    { href: "/admin/audit", label: "Audit Log", icon: Activity },
  ];

  const isStaffOrAdmin =
    currentUser?.role === "staff" || currentUser?.role === "admin";
  const isAuthorized =
    mode === "admin" ? Boolean(currentUser && isStaffOrAdmin) : Boolean(currentUser);

  const navItems = mode === "admin" ? adminNav : userNav;

  const renderSidebarLinks = () => (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {mode === "admin"
              ? currentUser?.role === "admin"
                ? "Admin Console"
                : "Staff Desk"
              : "Personal Workspace"}
          </p>
          <nav className="mt-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin" || item.href === "/dashboard"
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 active:scale-[0.98]",
                    active
                      ? "bg-primary/10 text-primary shadow-2xs dark:bg-blue-500/15 dark:text-blue-400"
                      : "text-muted-foreground hover:bg-surface-subtle hover:text-foreground hover:translate-x-0.5"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-border pt-4">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Quick Switch
          </p>
          <div className="mt-2 space-y-1">
            <Link
              href="/items"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-subtle hover:text-foreground"
            >
              <Search className="h-4 w-4" />
              Public Catalog
            </Link>
            {mode === "admin" ? (
              <Link
                href="/dashboard"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-subtle hover:text-foreground"
              >
                <LayoutDashboard className="h-4 w-4" />
                Personal Workspace
              </Link>
            ) : (
              isStaffOrAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                >
                  <Shield className="h-4 w-4" />
                  {currentUser?.role === "admin" ? "Admin Console" : "Staff Desk"}
                </Link>
              )
            )}
          </div>
        </div>
      </div>

      {currentUser && (
        <div className="mt-6 rounded-xl border border-border bg-surface-subtle/60 p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white dark:bg-blue-600">
              {getInitials(currentUser.firstName, currentUser.lastName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {currentUser.firstName} {currentUser.lastName}
              </p>
              <p className="truncate text-xs text-muted-foreground font-mono">
                {currentUser.institutionId}
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <Badge
              variant={
                currentUser.role === "admin"
                  ? "admin"
                  : currentUser.role === "staff"
                  ? "staff"
                  : "default"
              }
              className="uppercase text-[10px]"
            >
              {currentUser.role}
            </Badge>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              ● Active
            </span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <DemoBar />
      <Navbar />

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {/* Desktop Sidebar */}
        {hydrated && isAuthorized && (
          <aside className="hidden w-64 shrink-0 border-r border-border bg-surface/60 lg:block">
            <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
              {renderSidebarLinks()}
            </div>
          </aside>
        )}

        {/* Mobile Workspace Bar */}
        <div className="flex min-w-0 flex-1 flex-col">
          {hydrated && isAuthorized && (
            <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-2.5 lg:hidden">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {mode === "admin" ? "Moderation Console" : "Workspace Navigation"}
              </span>
              <Button
                variant="outline"
                size="xs"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-3.5 w-3.5" />
                Menu
              </Button>
            </div>
          )}

          {/* Mobile Drawer */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/60 backdrop-blur-xs"
              onClick={(e) => {
                if (e.target === e.currentTarget) setSidebarOpen(false);
              }}
            >
              <div className="relative w-72 max-w-[85vw] bg-surface shadow-2xl h-full overflow-y-auto">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="absolute right-3 top-3 rounded-lg p-1.5 text-muted-foreground hover:bg-surface-subtle cursor-pointer"
                  aria-label="Close sidebar"
                >
                  <X className="h-4 w-4" />
                </button>
                {renderSidebarLinks()}
              </div>
            </div>
          )}

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {!hydrated ? (
              <WorkspaceSkeleton />
            ) : !isAuthorized ? (
              <Card className="mx-auto my-12 max-w-lg p-8 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                  <Lock className="h-6 w-6" />
                </div>
                <h1 className="text-xl font-bold text-foreground">
                  {mode === "admin"
                    ? "Staff or Administrator Access Required"
                    : "Sign In Required"}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {mode === "admin"
                    ? "Role-based access control protects moderation queues, claims verification, and user administration. Switch to Staff or Admin below to inspect this console."
                    : "Sign in or pick a demo role below to manage your lost & found listings, track claims, and view notifications."}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  {mode === "admin" ? (
                    <>
                      <Button
                        variant="primary"
                        onClick={() => {
                          switchDemoUser("usr-claire");
                          toast.success("Switched to Claire Mendoza (Staff)");
                        }}
                      >
                        Enter as Staff (Claire)
                      </Button>
                      <Button
                        variant="dark"
                        onClick={() => {
                          switchDemoUser("usr-devon");
                          toast.success("Switched to Devon Cruz (Admin)");
                        }}
                      >
                        Enter as Admin (Devon)
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant="primary"
                        onClick={() => {
                          switchDemoUser("usr-maya");
                          toast.success("Signed in as Maya Reyes (Demo User)");
                        }}
                      >
                        Quick Enter as Maya (User)
                      </Button>
                      <Link href="/login">
                        <Button variant="outline">Go to Sign In</Button>
                      </Link>
                    </>
                  )}
                </div>
              </Card>
            ) : (
              children
            )}
          </main>

          <footer className="border-t border-border bg-surface/60 px-4 py-3 text-xs text-muted-foreground sm:px-6 lg:px-8">
            <div className="flex flex-col items-center justify-between gap-1.5 sm:flex-row">
              <span>
                © {new Date().getFullYear()} Retrieve · Built by{" "}
                <a
                  href="https://wolfbuilds.xyz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-foreground hover:text-primary transition-colors"
                >
                  WolfBuilds
                </a>
              </span>
              <span>
                Wish to acquire or deploy your own system?{" "}
                <a
                  href="https://wolfbuilds.xyz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  wolfbuilds.xyz ↗
                </a>{" "}
                · Discord: <span className="font-mono text-foreground">greywolfxd</span>
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
