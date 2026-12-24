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
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { ClaimStatus } from "@/types/retrieve";
import { cn, formatRelativeDate } from "@/lib/utils";

function ClaimBadge({ status }: { status: ClaimStatus }) {
  const variantMap: Record<
    ClaimStatus,
    "claimed" | "active" | "danger" | "resolved" | "archived"
  > = {
    pending: "claimed",
    approved: "active",
    rejected: "danger",
    completed: "resolved",
    withdrawn: "archived",
  };
  return (
    <Badge variant={variantMap[status]} className="capitalize">
      {status}
    </Badge>
  );
}

export default function ClaimsPage() {
  const {
    state,
    currentUser,
    getItemById,
    getUserById,
    updateClaimStatus,
  } = useRetrieveStore();
  const [tab, setTab] = useState<"outgoing" | "incoming">("outgoing");

  const myItemIds = useMemo(
    () =>
      new Set(
        state.items
          .filter((i) => i.userId === currentUser?.id)
          .map((i) => i.id)
      ),
    [state.items, currentUser]
  );

  const outgoing = useMemo(
    () =>
      currentUser
        ? state.claims.filter((c) => c.claimantId === currentUser.id)
        : [],
    [state.claims, currentUser]
  );

  const incoming = useMemo(
    () => state.claims.filter((c) => myItemIds.has(c.itemId)),
    [state.claims, myItemIds]
  );

  const activeList = tab === "outgoing" ? outgoing : incoming;

  const handleAction = (
    claimId: string,
    status: ClaimStatus,
    note?: string
  ) => {
    const res = updateClaimStatus(claimId, status, note);
    if (!res.ok) {
      toast.error(res.message ?? "Action failed.");
      return;
    }
    toast.success(`Claim updated to ${status}.`);
  };

  return (
    <WorkspaceShell mode="user">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Ownership Claims
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track claims you submitted and verify incoming ownership proofs on
            your listings.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-surface-subtle p-1">
          <button
            type="button"
            onClick={() => setTab("outgoing")}
            className={cn(
              "rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              tab === "outgoing"
                ? "bg-surface text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            My Claims ({outgoing.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("incoming")}
            className={cn(
              "rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              tab === "incoming"
                ? "bg-surface text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Incoming on My Listings ({incoming.length})
          </button>
        </div>

        {activeList.length === 0 ? (
          <EmptyState
            icon={<FileCheck2 className="h-6 w-6" />}
            title={
              tab === "outgoing"
                ? "No outgoing claims yet"
                : "No incoming claims yet"
            }
            description={
              tab === "outgoing"
                ? "Browse the catalog and submit a verified claim when you spot your lost item."
                : "When someone claims one of your found or lost listings, their proof of ownership will appear here."
            }
            action={
              tab === "outgoing" ? (
                <Link href="/items">
                  <Button variant="primary" size="sm">
                    Browse Catalog
                  </Button>
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-4">
            {activeList.map((claim) => {
              const item = getItemById(claim.itemId);
              const claimant = getUserById(claim.claimantId);
              const reviewer = getUserById(claim.reviewerId);
              return (
                <Card key={claim.id} className="p-5 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <ClaimBadge status={claim.status} />
                        {item && (
                          <span className="font-mono text-xs text-muted-foreground">
                            {item.refCode}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          · Submitted {formatRelativeDate(claim.createdAt)}
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-base font-semibold text-foreground">
                        {item?.title ?? "Removed Item"}
                      </h2>
                      {tab === "incoming" && claimant && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Claimant:{" "}
                          <strong className="text-foreground">
                            {claimant.firstName} {claimant.lastName}
                          </strong>{" "}
                          ({claimant.institutionId})
                        </p>
                      )}
                    </div>

                    {item && (
                      <Link href={`/items/${item.id}`}>
                        <Button variant="outline" size="xs">
                          <ExternalLink className="h-3.5 w-3.5" />
                          Inspect Listing
                        </Button>
                      </Link>
                    )}
                  </div>

                  <div className="rounded-xl border border-border bg-background/70 p-3.5 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Submitted Proof of Ownership
                    </p>
                    <p className="mt-1 text-foreground leading-relaxed">
                      {claim.proofDetails}
                    </p>
                    {claim.contactNote && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        <strong>Handover note:</strong> {claim.contactNote}
                      </p>
                    )}
                  </div>

                  {claim.reviewNote && (
                    <div className="rounded-lg border border-blue-200/70 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200">
                      <strong>
                        Review note
                        {reviewer ? ` (${reviewer.firstName} ${reviewer.lastName})` : ""}:
                      </strong>{" "}
                      {claim.reviewNote}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    {tab === "outgoing" && claim.status === "pending" && (
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => handleAction(claim.id, "withdrawn")}
                      >
                        Withdraw Claim
                      </Button>
                    )}

                    {tab === "incoming" && claim.status === "pending" && (
                      <>
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() =>
                            handleAction(
                              claim.id,
                              "rejected",
                              "Identifying details did not match item."
                            )
                          }
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                        <Button
                          variant="primary"
                          size="xs"
                          onClick={() =>
                            handleAction(
                              claim.id,
                              "approved",
                              "Proof verified by listing owner. Ready for handover."
                            )
                          }
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve Proof
                        </Button>
                      </>
                    )}

                    {tab === "incoming" && claim.status === "approved" && (
                      <Button
                        variant="success"
                        size="xs"
                        onClick={() =>
                          handleAction(
                            claim.id,
                            "completed",
                            "Item successfully returned to verified owner."
                          )
                        }
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Confirm Handover Complete
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
