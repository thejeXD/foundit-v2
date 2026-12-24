"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Flag,
  Lock,
  MapPin,
  ShieldCheck,
  Tag,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/public-layout";
import {
  CategoryFallbackIcon,
  ItemStatusBadge,
} from "@/components/items/item-card";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Textarea,
} from "@/components/ui/primitives";
import { CustomSelect } from "@/components/ui/custom-select";
import { useRetrieveStore } from "@/context/store-context";
import { REPORT_REASONS } from "@/lib/constants";
import {
  claimSubmissionSchema,
  reportSubmissionSchema,
  type ClaimSubmissionValues,
  type ReportSubmissionValues,
} from "@/lib/validations";
import { formatDateTime } from "@/lib/utils";

export default function ItemDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    state,
    currentUser,
    getUserById,
    submitClaim,
    submitReport,
    switchDemoUser,
  } = useRetrieveStore();

  const [claimOpen, setClaimOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const item = state.items.find((i) => i.id === params.id);
  const poster = getUserById(item?.userId);

  const myExistingClaim =
    currentUser && item
      ? state.claims.find(
          (c) =>
            c.itemId === item.id &&
            c.claimantId === currentUser.id &&
            c.status !== "withdrawn"
        ) ?? null
      : null;

  const relatedItems = item
    ? state.items
        .filter((other) => {
          const opposite = item.type === "lost" ? "found" : "lost";
          return (
            other.id !== item.id &&
            other.status === "active" &&
            (other.type === opposite || other.category === item.category)
          );
        })
        .slice(0, 4)
    : [];

  const claimForm = useForm<ClaimSubmissionValues>({
    resolver: zodResolver(claimSubmissionSchema),
    defaultValues: { proofDetails: "", contactNote: "" },
  });

  const reportForm = useForm<ReportSubmissionValues>({
    resolver: zodResolver(reportSubmissionSchema),
    defaultValues: { reason: "", details: "" },
  });

  if (!item || item.status === "removed") {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Listing Not Found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This item may have been removed or the reference link is invalid.
          </p>
          <Link href="/items" className="mt-6 inline-block">
            <Button variant="primary">Back to Catalog</Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const isOwner = currentUser?.id === item.userId;
  const canClaim =
    !isOwner &&
    (item.status === "active" || item.status === "claimed") &&
    !myExistingClaim;

  const onClaimSubmit = (values: ClaimSubmissionValues) => {
    const res = submitClaim(item.id, values.proofDetails, values.contactNote);
    if (!res.ok) {
      toast.error(res.message ?? "Could not submit claim.");
      return;
    }
    toast.success("Ownership claim submitted! Track verification in Claims.");
    claimForm.reset();
    setClaimOpen(false);
  };

  const onReportSubmit = (values: ReportSubmissionValues) => {
    const res = submitReport(item.id, values.reason, values.details);
    if (!res.ok) {
      toast.error(res.message ?? "Failed to submit report.");
      return;
    }
    toast.success(
      "Listing flagged for moderation. Your identity stays private from the poster."
    );
    reportForm.reset();
    setReportOpen(false);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </button>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Primary Column */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="overflow-hidden">
              <div className="relative aspect-[16/10] w-full bg-surface-subtle">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-muted-foreground">
                    <CategoryFallbackIcon category={item.category} className="h-14 w-14 opacity-60" />
                    <span className="text-sm font-medium">No photograph provided</span>
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={item.type === "lost" ? "lost" : "found"}
                    className="uppercase text-[11px]"
                  >
                    {item.type} item
                  </Badge>
                  <ItemStatusBadge status={item.status} />
                  <span className="rounded-md bg-surface-subtle px-2 py-0.5 font-mono text-xs text-muted-foreground">
                    {item.refCode}
                  </span>
                </div>

                <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {item.title}
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {item.description}
                </p>

                {/* Metadata Grid */}
                <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-border bg-background/70 p-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Tag className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Category
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {item.category}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Date {item.type === "lost" ? "Lost" : "Found"}
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {formatDateTime(item.occurredAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Location
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {item.location}
                      </p>
                      {item.specificLocation && (
                        <p className="text-xs text-muted-foreground">
                          {item.specificLocation}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <UserIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Reported By
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {poster
                          ? `${poster.firstName} ${poster.lastName.charAt(0)}.`
                          : "Campus Member"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Contact hidden until claim verified
                      </p>
                    </div>
                  </div>
                </div>

                {item.custodyLocation && (
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                        Current Custody
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-emerald-950 dark:text-emerald-100">
                        {item.custodyLocation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Action & Matches Sidebar */}
          <div className="space-y-5">
            <Card className="p-6">
              <h2 className="text-base font-semibold text-foreground">
                {item.type === "found"
                  ? "Is this your belonging?"
                  : "Did you find this item?"}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {item.type === "found"
                  ? "Submit a verified ownership claim with unique details (marks, contents, serial number) for staff or finder approval."
                  : "Submit a claim/recovery note so the owner and campus Lost & Found Desk can coordinate safe return."}
              </p>

              <div className="mt-5 space-y-2.5">
                {!currentUser ? (
                  <div className="rounded-xl border border-border bg-surface-subtle/60 p-4 space-y-3">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                      <Lock className="h-3.5 w-3.5 text-primary" />
                      Sign in required to claim or report
                    </p>
                    <div className="flex flex-col gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          switchDemoUser("usr-maya");
                          toast.success("Signed in as Maya Reyes (Demo User)");
                        }}
                      >
                        Quick Sign In as Maya (Demo)
                      </Button>
                      <Link href="/login" className="w-full">
                        <Button variant="outline" size="sm" className="w-full">
                          Go to Login Page
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : isOwner ? (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
                    This is your listing. Manage edits, status updates, or incoming
                    claims from your workspace.
                    <div className="mt-3 flex gap-2">
                      <Link href="/my-items" className="flex-1">
                        <Button size="sm" variant="primary" className="w-full">
                          Manage Listing
                        </Button>
                      </Link>
                      <Link href="/claims" className="flex-1">
                        <Button size="sm" variant="outline" className="w-full">
                          View Claims
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : myExistingClaim ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Claim Status:{" "}
                      <span className="capitalize">{myExistingClaim.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                      You already have an active claim on {item.refCode}. Track updates
                      in your Claims tab.
                    </p>
                    <Link href="/claims" className="mt-3 block">
                      <Button size="sm" variant="outline" className="w-full">
                        Track My Claim
                      </Button>
                    </Link>
                  </div>
                ) : item.status === "resolved" || item.status === "archived" ? (
                  <div className="rounded-xl border border-border bg-surface-subtle p-3.5 text-xs text-muted-foreground">
                    This item has already been marked as{" "}
                    <strong className="text-foreground capitalize">{item.status}</strong>{" "}
                    and is closed to new claims.
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={!canClaim}
                    onClick={() => setClaimOpen(true)}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {item.type === "found"
                      ? "Claim This Item"
                      : "I Found This Item"}
                  </Button>
                )}

                {currentUser && !isOwner && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-muted-foreground hover:text-rose-600"
                    onClick={() => setReportOpen(true)}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Report Listing for Moderation
                  </Button>
                )}
              </div>
            </Card>

            {/* Related Listings */}
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-foreground">
                Related &amp; Potential Matches
              </h3>
              <div className="mt-3 space-y-3">
                {relatedItems.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No related active listings right now.
                  </p>
                ) : (
                  relatedItems.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/items/${rel.id}`}
                      className="block rounded-lg border border-border p-3 hover:border-blue-300 dark:hover:border-blue-800 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={rel.type === "lost" ? "lost" : "found"}
                          className="uppercase text-[10px]"
                        >
                          {rel.type}
                        </Badge>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {rel.refCode}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-sm font-medium text-foreground">
                        {rel.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {rel.location} · {rel.category}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Claim Modal */}
      <Modal
        open={claimOpen}
        onClose={() => setClaimOpen(false)}
        title={
          item.type === "found"
            ? `Claim ${item.refCode}`
            : `Report Recovery for ${item.refCode}`
        }
        description="Provide specific identifying details only the owner or finder would know. This proof is reviewed privately."
      >
        <form onSubmit={claimForm.handleSubmit(onClaimSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Proof of Ownership / Identifying Details *
            </label>
            <Textarea
              {...claimForm.register("proofDetails")}
              placeholder="e.g., Serial number last 4 digits, wallpaper description, initials inside cover, scratches, or exact contents..."
              rows={4}
            />
            {claimForm.formState.errors.proofDetails && (
              <p className="mt-1 text-xs text-rose-600">
                {claimForm.formState.errors.proofDetails.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Preferred Handover Window (optional)
            </label>
            <Input
              {...claimForm.register("contactNote")}
              placeholder="e.g., Available at Student Center desk between 2–4 PM"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setClaimOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Verified Claim
            </Button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={`Flag ${item.refCode} for Moderation`}
        description="Flags are sent strictly to Campus Staff & Admins. Your name and email are never shared with the listing owner."
      >
        <form onSubmit={reportForm.handleSubmit(onReportSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Reason *
            </label>
            <Controller
              control={reportForm.control}
              name="reason"
              render={({ field }) => (
                <CustomSelect
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select a reason..."
                  options={REPORT_REASONS.map((r) => ({ value: r, label: r }))}
                />
              )}
            />
            {reportForm.formState.errors.reason && (
              <p className="mt-1 text-xs text-rose-600">
                {reportForm.formState.errors.reason.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Details *
            </label>
            <Textarea
              {...reportForm.register("details")}
              placeholder="Explain what should be reviewed by moderators..."
              rows={3}
            />
            {reportForm.formState.errors.details && (
              <p className="mt-1 text-xs text-rose-600">
                {reportForm.formState.errors.details.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReportOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Submit Flag
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
}
