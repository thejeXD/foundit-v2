"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import {
  Badge,
  Button,
  Card,
  Input,
  Textarea,
} from "@/components/ui/primitives";
import { CustomSelect } from "@/components/ui/custom-select";
import { CustomDateTimePicker } from "@/components/ui/custom-datetime-picker";
import { useRetrieveStore } from "@/context/store-context";
import {
  CAMPUS_LOCATIONS,
  CONTACT_PREFERENCES,
  ITEM_CATEGORIES,
} from "@/lib/constants";
import {
  itemSubmissionSchema,
  type ItemSubmissionValues,
} from "@/lib/validations";
import { Item } from "@/types/retrieve";
import { cn } from "@/lib/utils";

function defaultDateTimeLocal(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

function SubmitItemForm() {
  const searchParams = useSearchParams();
  const { createItem } = useRetrieveStore();

  const initialType = searchParams.get("type") === "found" ? "found" : "lost";
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [submittedResult, setSubmittedResult] = useState<{
    item: Item;
    matches: Item[];
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(itemSubmissionSchema),
    defaultValues: {
      type: initialType as "lost" | "found",
      title: "",
      category: "",
      description: "",
      location: "",
      specificLocation: "",
      occurredAt: defaultDateTimeLocal(),
      custodyLocation: "",
      contactPreference: "in-app" as const,
    },
  });

  const selectedType = watch("type");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Please upload a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Please keep showcase images under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (values: ItemSubmissionValues) => {
    const res = createItem({
      ...values,
      occurredAt: new Date(values.occurredAt).toISOString(),
      imageUrl: imagePreview,
    });
    if (!res.ok || !res.data) {
      toast.error(res.message ?? "Could not publish listing.");
      return;
    }
    setSubmittedResult(res.data);
    toast.success(`Published ${res.data.item.refCode} to the live catalog!`);
  };

  if (submittedResult) {
    const { item, matches } = submittedResult;
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card className="p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-4 font-mono text-xs font-semibold text-primary">
            {item.refCode}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">
            Listing Published Successfully
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your {item.type} item &ldquo;{item.title}&rdquo; is now searchable in
            the Retrieve catalog and logged to your activity feed.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/items/${item.id}`}>
              <Button variant="primary">
                View Listing
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                setSubmittedResult(null);
                setImagePreview(undefined);
                reset({
                  type: item.type,
                  title: "",
                  category: "",
                  description: "",
                  location: "",
                  specificLocation: "",
                  occurredAt: defaultDateTimeLocal(),
                  custodyLocation: "",
                  contactPreference: "in-app",
                });
              }}
            >
              Submit Another Item
            </Button>
          </div>
        </Card>

        {matches.length > 0 && (
          <Card className="border-blue-200 bg-blue-50/50 p-6 dark:border-blue-900/60 dark:bg-blue-950/30">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-800 dark:text-blue-300">
              <Sparkles className="h-4 w-4" />
              {matches.length} Potential{" "}
              {matches.length === 1 ? "Match" : "Matches"} Detected Immediately
            </div>
            <p className="mt-1 text-xs text-blue-700/80 dark:text-blue-300/80">
              We also sent deep-linked match alerts to both parties&apos; inboxes.
            </p>
            <div className="mt-4 space-y-2.5">
              {matches.map((m) => (
                <Link
                  key={m.id}
                  href={`/items/${m.id}`}
                  className="flex items-center justify-between rounded-xl border border-blue-200/80 bg-surface p-3.5 hover:border-blue-400 transition-colors dark:border-blue-900"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={m.type === "lost" ? "lost" : "found"} className="uppercase text-[10px]">
                        {m.type}
                      </Badge>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {m.refCode}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {m.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {m.location} · {m.category}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-primary" />
                </Link>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Report a Lost or Found Item
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Provide accurate category and location details so Retrieve can match
          your report automatically.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Type Switch */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Listing Type *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(["lost", "found"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setValue("type", t)}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-all cursor-pointer",
                    selectedType === t
                      ? t === "lost"
                        ? "border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 ring-1 ring-rose-500"
                        : "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-1 ring-emerald-500"
                      : "border-border bg-surface hover:bg-surface-subtle/50"
                  )}
                >
                  <p className="text-sm font-semibold capitalize text-foreground">
                    {t === "lost" ? "I Lost Something" : "I Found Something"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t === "lost"
                      ? "Alert finders & get notified on matching turns-ins."
                      : "Help return an item safely via verified claim."}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Core Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Item Title *
              </label>
              <Input
                placeholder="e.g., Matte Black Hydro Flask 32oz or Silver USB-C Hub"
                {...register("title")}
              />
              {errors.title && (
                <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Category *
              </label>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <CustomSelect
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Select category..."
                    options={ITEM_CATEGORIES.map((c) => ({ value: c, label: c }))}
                  />
                )}
              />
              {errors.category && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Date &amp; Time {selectedType === "lost" ? "Lost" : "Found"} *
              </label>
              <Controller
                control={control}
                name="occurredAt"
                render={({ field }) => (
                  <CustomDateTimePicker
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.occurredAt && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.occurredAt.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Description *
            </label>
            <Textarea
              rows={4}
              placeholder="Describe color, brand, size, and general appearance. Tip: For found items, hold back 1–2 private details so claimants can prove ownership."
              {...register("description")}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Location & Custody */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Campus Zone / Building *
              </label>
              <Controller
                control={control}
                name="location"
                render={({ field }) => (
                  <CustomSelect
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Select location..."
                    options={CAMPUS_LOCATIONS.map((l) => ({ value: l, label: l }))}
                  />
                )}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.location.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Specific Spot (optional)
              </label>
              <Input
                placeholder="e.g., 3rd Floor Quiet Wing, Room E-201"
                {...register("specificLocation")}
              />
            </div>

            {selectedType === "found" && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Where is the item currently held?
                </label>
                <Input
                  placeholder="e.g., Turned in to Main Library Information Desk"
                  {...register("custodyLocation")}
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Preferred Contact &amp; Handover Mode *
              </label>
              <Controller
                control={control}
                name="contactPreference"
                render={({ field }) => (
                  <CustomSelect
                    value={field.value}
                    onChange={field.onChange}
                    options={CONTACT_PREFERENCES.map((cp) => ({
                      value: cp.value,
                      label: cp.label,
                    }))}
                  />
                )}
              />
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Photograph (optional, max 2 MB)
            </label>
            {imagePreview ? (
              <div className="relative overflow-hidden rounded-xl border border-border bg-surface-subtle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Upload preview"
                  className="max-h-64 w-full object-contain"
                />
                <Button
                  type="button"
                  size="xs"
                  variant="danger"
                  onClick={() => setImagePreview(undefined)}
                  className="absolute right-3 top-3"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </Button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/50 px-6 py-8 text-center transition-colors hover:border-primary/60 hover:bg-surface-subtle/40">
                <ImagePlus className="h-7 w-7 text-muted-foreground" />
                <span className="mt-2 text-sm font-medium text-foreground">
                  Click to attach a photo
                </span>
                <span className="mt-0.5 text-xs text-muted-foreground">
                  JPG, PNG, or WebP · Saved locally in your browser for this demo
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
            <Link href="/dashboard">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button type="submit" variant="primary" size="lg">
              Publish Listing
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function SubmitItemPage() {
  return (
    <WorkspaceShell mode="user">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-surface-subtle" />}>
        <SubmitItemForm />
      </Suspense>
    </WorkspaceShell>
  );
}
