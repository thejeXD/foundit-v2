"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Flag,
  Package,
  Shield,
  Users,
} from "lucide-react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { formatRelativeDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { state, currentUser, getItemById, getUserById } = useRetrieveStore();

  const metrics = useMemo(() => {
    const activeItems = state.items.filter((i) => i.status === "active").length;
    const resolvedItems = state.items.filter((i) => i.status === "resolved").length;
    const pendingClaims = state.claims.filter((c) => c.status === "pending");
    const openReports = state.reports.filter(
      (r) => r.status === "open" || r.status === "reviewing"
    );
    const activeUsers = state.users.filter((u) => u.status === "active").length;
    const archivedUsers = state.users.filter((u) => u.status === "archived").length;
    return {
      activeItems,
      resolvedItems,
      pendingClaims,
      openReports,
      activeUsers,
      archivedUsers,
    };
  }, [state]);

  const recentAdminLogs = useMemo(
    () => state.auditLogs.filter((l) => l.scope === "admin").slice(0, 6),
    [state.auditLogs]
  );

  return (
    <WorkspaceShell mode="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {currentUser?.role === "admin"
                  ? "Admin Operations Console"
                  : "Staff Lost & Found Desk"}
              </h1>
              <Badge
                variant={currentUser?.role === "admin" ? "admin" : "staff"}
                className="uppercase text-[10px]"
              >
                {currentUser?.role}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {currentUser?.role === "admin"
                ? "Full system visibility: claims verification, moderation queue, listings, user roles, and audit logs."
                : "Staff Desk permissions: verify claims, moderate reports, manage listings, and assist regular members (role elevation restricted to Admins)."}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/claims">
              <Button variant="primary" size="sm">
                <FileCheck2 className="h-4 w-4" />
                Claims Desk ({metrics.pendingClaims.length})
              </Button>
            </Link>
            <Link href="/admin/reports">
              <Button variant="outline" size="sm">
                <Flag className="h-4 w-4" />
                Moderation ({metrics.openReports.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Active Listings</span>
              <Package className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-foreground">
              {metrics.activeItems}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {state.items.filter((i) => i.status !== "removed").length} total
              recorded
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Verified Returns</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-emerald-600 dark:text-emerald-400">
              {metrics.resolvedItems}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Handed over &amp; resolved
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Pending Claims</span>
              <FileCheck2 className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-foreground">
              {metrics.pendingClaims.length}
            </p>
            <Link
              href="/admin/claims"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Open Claims Desk <ArrowRight className="h-3 w-3" />
            </Link>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Active Members</span>
              <Users className="h-4 w-4 text-violet-500" />
            </div>
            <p className="mt-3 font-display text-3xl font-bold text-foreground">
              {metrics.activeUsers}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {metrics.archivedUsers} archived accounts
            </p>
          </Card>
        </div>

        {/* Action Queues */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Claims Awaiting Review */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground inline-flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-primary" />
                Claims Awaiting Verification
              </h2>
              <Link
                href="/admin/claims"
                className="text-xs font-medium text-primary hover:underline"
              >
                Manage all
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {metrics.pendingClaims.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No pending claims in the queue.
                </p>
              ) : (
                metrics.pendingClaims.slice(0, 4).map((claim) => {
                  const item = getItemById(claim.itemId);
                  const claimant = getUserById(claim.claimantId);
                  return (
                    <div
                      key={claim.id}
                      className="rounded-xl border border-border bg-background/60 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-primary font-semibold">
                          {item?.refCode ?? claim.itemId}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeDate(claim.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {item?.title ?? "Unknown item"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                        {claimant
                          ? `${claimant.firstName} ${claimant.lastName}: `
                          : ""}
                        {claim.proofDetails}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          {/* Open Moderation Reports */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground inline-flex items-center gap-2">
                <Flag className="h-4 w-4 text-amber-500" />
                Open Moderation Flags
              </h2>
              <Link
                href="/admin/reports"
                className="text-xs font-medium text-primary hover:underline"
              >
                Open queue
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {metrics.openReports.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  All moderation reports have been reviewed.
                </p>
              ) : (
                metrics.openReports.slice(0, 4).map((report) => {
                  const item = getItemById(report.itemId);
                  return (
                    <div
                      key={report.id}
                      className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/20"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="claimed" className="text-[10px]">
                          {report.reason}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeDate(report.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-foreground">
                        {item?.refCode} · {item?.title ?? "Unknown Item"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                        {report.details}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        {/* Recent Admin Audit Feed */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground inline-flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Recent Staff &amp; Admin Audit Activity
            </h2>
            <Link
              href="/admin/audit"
              className="text-xs font-medium text-primary hover:underline"
            >
              Full Audit Log
            </Link>
          </div>

          <div className="mt-4 divide-y divide-border">
            {recentAdminLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge
                    variant={log.actorRole === "admin" ? "admin" : "staff"}
                    className="uppercase text-[10px]"
                  >
                    <Shield className="h-2.5 w-2.5" />
                    {log.actorRole}
                  </Badge>
                  <span className="font-medium text-foreground">
                    {log.actorName}
                  </span>
                  <span className="text-muted-foreground">{log.details}</span>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">
                  {formatRelativeDate(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </WorkspaceShell>
  );
}
