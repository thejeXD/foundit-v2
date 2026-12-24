"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCheck,
  ExternalLink,
  FileCheck2,
  X,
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
import { ClaimStatus } from "@/types/retrieve";
import { cn, formatDateTime } from "@/lib/utils";

export default function AdminClaimsPage() {
  const { state, getItemById, getUserById, updateClaimStatus } =
    useRetrieveStore();
  const [filter, setFilter] = useState<"all" | ClaimStatus>("pending");
  const [notesByClaim, setNotesByClaim] = useState<Record<string, string>>({});

  const visibleClaims = useMemo(
    () =>
      filter === "all"
        ? state.claims
        : state.claims.filter((c) => c.status === filter),
    [state.claims, filter]
  );

  const handleDecision = (claimId: string, status: ClaimStatus) => {
    const note = notesByClaim[claimId]?.trim();
    const res = updateClaimStatus(
      claimId,
      status,
      note ||
        (status === "approved"
          ? "Ownership proof verified by Lost & Found Desk."
          : status === "completed"
          ? "Physical handover verified with campus ID."
          : "Proof did not sufficiently match item records.")
    );
    if (!res.ok) {
      toast.error(res.message ?? "Could not update claim.");
      return;
    }
    toast.success(`Claim marked as ${status}.`);
  };

  return (
    <WorkspaceShell mode="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Claims Verification Desk
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review claimant proof of ownership, approve valid matches, and record
            physical desk handovers.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["pending", "approved", "completed", "rejected", "all"] as const).map(
            (s) => {
              const count =
                s === "all"
                  ? state.claims.length
                  : state.claims.filter((c) => c.status === s).length;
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

        {visibleClaims.length === 0 ? (
          <EmptyState
            icon={<FileCheck2 className="h-6 w-6" />}
            title="No claims in this queue"
            description="Switch tabs above to inspect approved, completed, or rejected claims."
          />
        ) : (
          <div className="space-y-4">
            {visibleClaims.map((claim) => {
              const item = getItemById(claim.itemId);
              const claimant = getUserById(claim.claimantId);
              const poster = getUserById(item?.userId);
              const reviewer = getUserById(claim.reviewerId);

              return (
                <Card key={claim.id} className="p-5 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            claim.status === "pending"
                              ? "claimed"
                              : claim.status === "completed"
                              ? "resolved"
                              : claim.status === "rejected"
                              ? "danger"
                              : "active"
                          }
                          className="capitalize"
                        >
                          {claim.status}
                        </Badge>
                        <span className="font-mono text-xs text-primary font-semibold">
                          {item?.refCode ?? claim.itemId}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          · {formatDateTime(claim.createdAt)}
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-base font-semibold text-foreground">
                        {item?.title ?? "Unknown Listing"}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Claimant:{" "}
                        <strong className="text-foreground">
                          {claimant
                            ? `${claimant.firstName} ${claimant.lastName} (${claimant.institutionId})`
                            : "Unknown"}
                        </strong>{" "}
                        · Listing Poster:{" "}
                        {poster
                          ? `${poster.firstName} ${poster.lastName}`
                          : "Unknown"}
                      </p>
                    </div>
                    {item && (
                      <Link href={`/items/${item.id}`}>
                        <Button variant="outline" size="xs">
                          <ExternalLink className="h-3.5 w-3.5" />
                          View Item
                        </Button>
                      </Link>
                    )}
                  </div>

                  <div className="rounded-xl border border-border bg-background/70 p-4 text-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Claimant Verification Proof
                    </p>
                    <p className="mt-1 text-foreground leading-relaxed">
                      {claim.proofDetails}
                    </p>
                    {claim.contactNote && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        <strong>Availability:</strong> {claim.contactNote}
                      </p>
                    )}
                  </div>

                  {(claim.status === "pending" || claim.status === "approved") && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <Input
                        value={notesByClaim[claim.id] ?? ""}
                        onChange={(e) =>
                          setNotesByClaim((prev) => ({
                            ...prev,
                            [claim.id]: e.target.value,
                          }))
                        }
                        placeholder="Add verification or handover desk note (optional)..."
                        className="flex-1 h-9 text-xs"
                      />
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {claim.status === "pending" && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDecision(claim.id, "rejected")}
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleDecision(claim.id, "approved")}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </Button>
                          </>
                        )}
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleDecision(claim.id, "completed")}
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Complete Handover
                        </Button>
                      </div>
                    </div>
                  )}

                  {claim.reviewNote &&
                    claim.status !== "pending" &&
                    claim.status !== "approved" && (
                      <p className="text-xs text-muted-foreground">
                        <strong>
                          Resolution
                          {reviewer
                            ? ` (${reviewer.firstName} ${reviewer.lastName})`
                            : ""}
                          :
                        </strong>{" "}
                        {claim.reviewNote}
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
