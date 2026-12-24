"use client";

import React, { useMemo, useState } from "react";
import { Activity, Search } from "lucide-react";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import {
  Badge,
  Card,
  EmptyState,
  Input,
} from "@/components/ui/primitives";
import { CustomSelect } from "@/components/ui/custom-select";
import { useRetrieveStore } from "@/context/store-context";
import { formatDateTime } from "@/lib/utils";

export default function AdminAuditPage() {
  const { state } = useRetrieveStore();
  const [scope, setScope] = useState<"all" | "admin" | "user">("all");
  const [targetType, setTargetType] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.auditLogs.filter((l) => {
      if (scope !== "all" && l.scope !== scope) return false;
      if (targetType !== "all" && l.targetType !== targetType) return false;
      if (q) {
        const hay = `${l.actorName} ${l.action} ${l.targetId} ${l.details}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.auditLogs, scope, targetType, query]);

  return (
    <WorkspaceShell mode="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Unified Audit Log
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Protected append-only trail of every user submission, claim decision,
            moderation action, and account change.
          </p>
        </div>

        <Card className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search actor, action, target ID, or details..."
                className="pl-9"
              />
            </div>
            <CustomSelect
              value={scope}
              onChange={(val) => setScope(val as "all" | "admin" | "user")}
              options={[
                { value: "all", label: "All Scopes" },
                { value: "admin", label: "Admin & Staff Only" },
                { value: "user", label: "User Activity Only" },
              ]}
            />
            <CustomSelect
              value={targetType}
              onChange={setTargetType}
              options={[
                { value: "all", label: "All Entities" },
                { value: "item", label: "Items" },
                { value: "claim", label: "Claims" },
                { value: "report", label: "Reports" },
                { value: "user", label: "Users" },
                { value: "auth", label: "Auth" },
              ]}
            />
          </div>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Activity className="h-6 w-6" />}
            title="No matching audit events"
            description="Adjust your filters to inspect other system activity."
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-subtle/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Target</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-surface-subtle/30 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap font-mono">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {log.actorName}
                          </span>
                          <Badge
                            variant={
                              log.actorRole === "admin"
                                ? "admin"
                                : log.actorRole === "staff"
                                ? "staff"
                                : "default"
                            }
                            className="uppercase text-[10px]"
                          >
                            {log.actorRole}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant="default" className="font-mono text-[11px]">
                          {log.action}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-muted-foreground">
                        {log.targetType}:{log.targetId}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </WorkspaceShell>
  );
}
