"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  CheckCircle2,
  ExternalLink,
  Flag,
  Lock,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
} from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { ReportStatus } from "@/types/retrieve";
import { cn, formatDateTime } from "@/lib/utils";

export default function AdminReportsPage() {
  const {
    state,
    getItemById,
    getUserById,
    updateReportStatus,
    setItemStatus,
  } = useRetrieveStore();
  const [filter, setFilter] = useState<"all" | ReportStatus>("open");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const visibleReports = useMemo(
    () =>
      filter === "all"
        ? state.reports
        : state.reports.filter((r) => r.status === filter),
    [state.reports, filter]
  );

  const handleUpdate = (reportId: string, status: ReportStatus) => {
    const res = updateReportStatus(
      reportId,
      status,
      notes[reportId]?.trim() ||
        (status === "resolved"
          ? "Reviewed and resolved by moderation team."
          : status === "dismissed"
          ? "No policy violation found."
          : "Under investigation by staff.")
    );
    if (!res.ok) {
      toast.error(res.message ?? "Could not update report.");
      return;
    }
    toast.success(`Report marked as ${status}.`);
  };

  return (
    <WorkspaceShell mode="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Moderation Queue
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review community-flagged listings. Reporter identities are restricted
            to Staff &amp; Admin and never exposed to listing owners.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["open", "reviewing", "resolved", "dismissed", "all"] as const).map(
            (s) => {
              const count =
                s === "all"
                  ? state.reports.length
                  : state.reports.filter((r) => r.status === s).length;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilter(s)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer",
                    filter === s
                      ? "bg-primary text-white"
                      : "border border-border bg-surface text-muted-foreground hover:text-foreground"
                  )}
                >
                  {s} ({count})
                </button>
              );
            }
          )}
        </div>

        {visibleReports.length === 0 ? (
          <EmptyState
            icon={<Flag className="h-6 w-6" />}
            title="Moderation queue is clear"
            description="No flagged listings match this status filter."
          />
        ) : (
          <div className="space-y-4">
            {visibleReports.map((report) => {
              const item = getItemById(report.itemId);
              const reporter = getUserById(report.reporterId);
              const poster = getUserById(item?.userId);
              const resolver = getUserById(report.resolvedBy);

              return (
                <Card key={report.id} className="p-5 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            report.status === "open"
                              ? "danger"
                              : report.status === "reviewing"
                              ? "claimed"
                              : report.status === "resolved"
                              ? "resolved"
                              : "archived"
                          }
                          className="capitalize"
                        >
                          {report.status}
                        </Badge>
                        <Badge variant="default">{report.reason}</Badge>
                        <span className="font-mono text-xs text-muted-foreground">
                          {item?.refCode ?? report.itemId}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          · {formatDateTime(report.createdAt)}
                        </span>
                      </div>

                      <h2 className="mt-1.5 text-base font-semibold text-foreground">
                        {item?.title ?? "Removed Listing"}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>
                          Poster:{" "}
                          <strong className="text-foreground">
                            {poster
                              ? `${poster.firstName} ${poster.lastName}`
                              : "Unknown"}
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                          <Lock className="h-3 w-3" />
                          Reporter (Private):{" "}
                          {reporter
                            ? `${reporter.firstName} ${reporter.lastName} (${reporter.institutionId})`
                            : "Unknown"}
                        </span>
                      </p>
                    </div>

                    {item && (
                      <Link href={`/items/${item.id}`}>
                        <Button variant="outline" size="xs">
                          <ExternalLink className="h-3.5 w-3.5" />
                          Inspect Item
                        </Button>
                      </Link>
                    )}
                  </div>

                  <div className="rounded-xl border border-border bg-background/70 p-3.5 text-sm text-foreground">
                    {report.details}
                  </div>

                  {(report.status === "open" || report.status === "reviewing") && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <Input
                        value={notes[report.id] ?? ""}
                        onChange={(e) =>
                          setNotes((prev) => ({
                            ...prev,
                            [report.id]: e.target.value,
                          }))
                        }
                        placeholder="Resolution note for audit log..."
                        className="flex-1 h-9 text-xs"
                      />
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleUpdate(report.id, "dismissed")}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Dismiss
                        </Button>
                        <Button
                          variant="success"
                          size="xs"
                          onClick={() => handleUpdate(report.id, "resolved")}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Resolve Flag
                        </Button>
                        {item && item.status !== "archived" && (
                          <Button
                            variant="danger"
                            size="xs"
                            onClick={() => {
                              setItemStatus(item.id, "archived");
                              handleUpdate(report.id, "resolved");
                            }}
                          >
                            <Archive className="h-3.5 w-3.5" />
                            Archive Listing &amp; Resolve
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {report.resolutionNote &&
                    (report.status === "resolved" ||
                      report.status === "dismissed") && (
                      <p className="text-xs text-muted-foreground">
                        <strong>
                          Resolution
                          {resolver
                            ? ` (${resolver.firstName} ${resolver.lastName})`
                            : ""}
                          :
                        </strong>{" "}
                        {report.resolutionNote}
                      </p>
                    )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
