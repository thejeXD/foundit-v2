"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCheck,
  FileCheck2,
  Flag,
  Mail,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { NotificationType } from "@/types/retrieve";
import { cn, formatRelativeDate } from "@/lib/utils";

function NotifIcon({ type }: { type: NotificationType }) {
  switch (type) {
    case "match":
      return <Sparkles className="h-4 w-4 text-primary" />;
    case "claim":
      return <FileCheck2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
    case "report":
      return <Flag className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
    case "admin_message":
      return <Mail className="h-4 w-4 text-violet-600 dark:text-violet-400" />;
    default:
      return <Bell className="h-4 w-4 text-muted-foreground" />;
  }
}

export default function InboxPage() {
  const {
    state,
    currentUser,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useRetrieveStore();
  const [filter, setFilter] = useState<"all" | "unread" | "claim" | "match">("all");

  const myNotifs = useMemo(() => {
    if (!currentUser) return [];
    return state.notifications.filter((n) => {
      if (n.userId !== currentUser.id) return false;
      if (filter === "unread") return !n.isRead;
      if (filter === "claim") return n.type === "claim";
      if (filter === "match") return n.type === "match";
      return true;
    });
  }, [state.notifications, currentUser, filter]);

  return (
    <WorkspaceShell mode="user">
      <div className="space-y-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Inbox &amp; Notifications
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Structured match alerts, claim updates, and administrative notices.
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                markAllNotificationsRead();
                toast.success("All notifications marked as read.");
              }}
            >
              <CheckCheck className="h-4 w-4" />
              Mark all read ({unreadCount})
            </Button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {(["all", "unread", "claim", "match"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer",
                filter === f
                  ? "bg-primary text-white"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground"
              )}
            >
              {f === "all" ? "All Alerts" : f === "claim" ? "Claims" : f === "match" ? "Matches" : "Unread"}
            </button>
          ))}
        </div>

        {/* List */}
        {myNotifs.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-6 w-6" />}
            title="You're all caught up"
            description="No notifications match this filter right now."
          />
        ) : (
          <div className="space-y-3">
            {myNotifs.map((n) => (
              <Card
                key={n.id}
                className={cn(
                  "p-4 transition-colors",
                  !n.isRead && "border-blue-300 bg-blue-50/30 dark:border-blue-900 dark:bg-blue-950/20"
                )}
              >
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface">
                    <NotifIcon type={n.type} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-foreground">
                          {n.title}
                        </h2>
                        {!n.isRead && (
                          <Badge variant="active" className="text-[10px]">
                            New
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeDate(n.createdAt)}
                      </span>
                    </div>

                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {n.body}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {n.linkPath && (
                        <Link
                          href={n.linkPath}
                          onClick={() => markNotificationRead(n.id)}
                        >
                          <Button variant="outline" size="xs">
                            {n.linkLabel ?? "Open"}
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </Link>
                      )}
                      {!n.isRead && (
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => markNotificationRead(n.id)}
                        >
                          Mark as read
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="xs"
                        className="ml-auto text-muted-foreground hover:text-rose-600"
                        onClick={() => {
                          deleteNotification(n.id);
                          toast.info("Notification dismissed.");
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
