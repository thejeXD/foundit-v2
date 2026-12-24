"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bell,
  FileCheck2,
  FolderKanban,
  Plus,
  Search,
} from "lucide-react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ItemStatusBadge } from "@/components/items/item-card";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { formatRelativeDate } from "@/lib/utils";

const LOGS_PER_PAGE = 5;

export default function DashboardPage() {
  const { state, currentUser, unreadCount } = useRetrieveStore();
  const [logPage, setLogPage] = useState(1);

  const myItems = useMemo(
    () =>
      currentUser
        ? state.items.filter(
            (i) => i.userId === currentUser.id && i.status !== "removed"
          )
        : [],
    [state.items, currentUser]
  );

  const myLostCount = myItems.filter((i) => i.type === "lost").length;
  const myFoundCount = myItems.filter((i) => i.type === "found").length;

  const activeClaimsCount = useMemo(() => {
    if (!currentUser) return 0;
    const myItemIds = new Set(myItems.map((i) => i.id));
    return state.claims.filter(
      (c) =>
        (c.claimantId === currentUser.id || myItemIds.has(c.itemId)) &&
        (c.status === "pending" || c.status === "approved")
    ).length;
  }, [state.claims, currentUser, myItems]);

  const myActivity = useMemo(
    () =>
      currentUser
        ? state.auditLogs.filter((l) => l.actorId === currentUser.id)
        : [],
    [state.auditLogs, currentUser]
  );

  const totalLogPages = Math.max(1, Math.ceil(myActivity.length / LOGS_PER_PAGE));
  const safeLogPage = Math.min(logPage, totalLogPages);
  const visibleLogs = myActivity.slice(
    (safeLogPage - 1) * LOGS_PER_PAGE,
    safeLogPage * LOGS_PER_PAGE
  );

  return (
    <WorkspaceShell mode="user">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Welcome back, {currentUser?.firstName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Track your lost &amp; found listings, monitor claim progress, and review
              match alerts.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/items">
              <Button variant="outline" size="sm">
                <Search className="h-4 w-4" />
                Browse Catalog
              </Button>
            </Link>
            <Link href="/submit">
              <Button variant="primary" size="sm">
                <Plus className="h-4 w-4" />
                Report Item
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card interactive className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">
                My Lost Reports
              </p>
              <Badge variant="lost">Lost</Badge>
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-foreground">
              {myLostCount}
            </p>
            <Link
              href="/my-items"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Manage listings <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>

          <Card interactive className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">
                My Found Reports
              </p>
              <Badge variant="found">Found</Badge>
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-foreground">
              {myFoundCount}
            </p>
            <Link
              href="/submit?type=found"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Turn in another item <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>

          <Card interactive className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">
                Active Claims
              </p>
              <FileCheck2 className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-foreground">
              {activeClaimsCount}
            </p>
            <Link
              href="/claims"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Review claims <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>

          <Card interactive className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">
                Unread Inbox Alerts
              </p>
              <Bell className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-foreground">
              {unreadCount}
            </p>
            <Link
              href="/inbox"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Open inbox <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>
        </div>

        {/* Two-column Workspace Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Recent Listings */}
          <Card className="p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                Your Recent Listings
              </h2>
              <Link
                href="/my-items"
                className="text-xs font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {myItems.length === 0 ? (
                <EmptyState
                  icon={<FolderKanban className="h-5 w-5" />}
                  title="No listings yet"
                  description="Report a lost or found belonging to start tracking matches."
                  action={
                    <Link href="/submit">
                      <Button size="sm" variant="primary">
                        Report First Item
                      </Button>
                    </Link>
                  }
                />
              ) : (
                myItems.slice(0, 5).map((item) => (
                  <Link
                    key={item.id}
                    href={`/items/${item.id}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border p-3.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-surface-subtle/40 hover:shadow-xs dark:hover:border-blue-800 active:scale-[0.99]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={item.type === "lost" ? "lost" : "found"}
                          className="uppercase text-[10px]"
                        >
                          {item.type}
                        </Badge>
                        <ItemStatusBadge status={item.status} />
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {item.refCode}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.location} · {formatRelativeDate(item.occurredAt)}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-1 group-hover:text-primary" />
                  </Link>
                ))
              )}
            </div>
          </Card>

          {/* Personal Activity Log (Working Pagination — fixes V1!) */}
          <Card className="p-6 lg:col-span-5 flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground inline-flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Recent Activity
              </h2>
              <span className="text-xs text-muted-foreground">
                {myActivity.length} events
              </span>
            </div>

            <div className="mt-4 flex-1 space-y-3">
              {visibleLogs.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No activity recorded yet.
                </p>
              ) : (
                visibleLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-border/80 bg-background/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default" className="text-[10px] font-mono">
                        {log.action}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        {formatRelativeDate(log.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                      {log.details}
                    </p>
                  </div>
                ))
              )}
            </div>

            {totalLogPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <Button
                  variant="outline"
                  size="xs"
                  disabled={safeLogPage <= 1}
                  onClick={() => setLogPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </Button>
                <span className="text-xs text-muted-foreground">
                  {safeLogPage} / {totalLogPages}
                </span>
                <Button
                  variant="outline"
                  size="xs"
                  disabled={safeLogPage >= totalLogPages}
                  onClick={() => setLogPage((p) => Math.min(totalLogPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </WorkspaceShell>
  );
}
