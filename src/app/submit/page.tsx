"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  FileText,
  ImagePlus,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { CategoryFallbackIcon } from "@/components/items/item-card";
import {
  Badge,
  Button,
  Card,
  Input,
  Textarea,
} from "@/components/ui/primitives";
import { CustomSelect } from "@/components/ui/custom-select";
import { CustomDateTimePicker } from "@/components/ui/custom-datetime-picker";
import { Skeleton } from "@/components/ui/skeletons";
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
import { cn, formatDateTime } from "@/lib/utils";

function defaultDateTimeLocal(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

const STEPS = [
  {
    id: 0,
    short: "Basics",
    title: "What happened?",
    subtitle: "Choose lost or found and tell us what the item is.",
    icon: Tag,
    fields: ["type", "title", "category"] as const,
  },
  {
    id: 1,
    short: "Location",
    title: "Where & when?",
    subtitle: "Pinpoint the building zone and approximate time.",
    icon: MapPin,
    fields: ["location", "specificLocation", "occurredAt", "custodyLocation"] as const,
  },
  {
    id: 2,
    short: "Details",
    title: "Describe & attach a photo",
    subtitle: "Help match the item quickly while keeping private marks safe.",
    icon: FileText,
    fields: ["description"] as const,
  },
  {
    id: 3,
    short: "Review",
    title: "Handover & final preview",
    subtitle: "Confirm how you'd like to connect and publish to the catalog.",
    icon: ShieldCheck,
    fields: ["contactPreference"] as const,
  },
];

function SubmitItemWizard() {
  const searchParams = useSearchParams();
  const { createItem } = useRetrieveStore();

  const initialType = searchParams.get("type") === "found" ? "found" : "lost";
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [submittedResult, setSubmittedResult] = useState<{
    item: Item;
    matches: Item[];
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    trigger,
    getValues,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ItemSubmissionValues>({
    resolver: zodResolver(itemSubmissionSchema),
    mode: "onTouched",
    defaultValues: {
      type: initialType as "lost" | "found",
      title: "",
      category: "",
      description: "",
      location: "",
      specificLocation: "",
      occurredAt: defaultDateTimeLocal(),
      custodyLocation: "",
      contactPreference: "in-app",
    },
  });

  const selectedType = watch("type");
  const descriptionVal = watch("description") ?? "";

  const goToStep = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };

  const handleNext = async () => {
    const fields = STEPS[step].fields;
    const valid = await trigger([...fields]);
    if (!valid) return;
    if (step < STEPS.length - 1) {
      goToStep(step + 1);
    }
  };

  const handlePrev = () => {
    if (step > 0) goToStep(step - 1);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)
    ) {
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
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mx-auto max-w-2xl space-y-6"
      >
        <Card className="p-8 text-center">
          <motion.div
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
          >
            <CheckCircle2 className="h-7 w-7" />
          </motion.div>
          <p className="mt-4 font-mono text-xs font-semibold text-primary">
            {item.refCode}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">
            Listing Published Successfully
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your {item.type} item &ldquo;{item.title}&rdquo; is now live in the
            Retrieve catalog and logged to your activity feed.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/items/${item.id}`}>
              <Button variant="primary">
                View Live Listing
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                setSubmittedResult(null);
                setImagePreview(undefined);
                setStep(0);
                setDirection(1);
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
              Report Another Item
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
                      <Badge
                        variant={m.type === "lost" ? "lost" : "found"}
                        className="uppercase text-[10px]"
                      >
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
      </motion.div>
    );
  }

  const currentStep = STEPS[step];
  const progressPercent = ((step + 1) / STEPS.length) * 100;
  const previewValues = step === 3 ? getValues() : null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header + Progress Counter */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
            Step {step + 1} of {STEPS.length}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            {currentStep.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {currentStep.subtitle}
          </p>
        </div>

        <Link
          href="/dashboard"
          className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors self-start sm:self-auto"
        >
          Cancel &amp; exit
        </Link>
      </div>

      {/* Interactive Stepper Bar */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            const isCompleted = idx < step;
            const isActive = idx === step;
            return (
              <button
                key={s.id}
                type="button"
                disabled={idx > step}
                onClick={() => {
                  if (idx < step) goToStep(idx);
                }}
                className={cn(
                  "flex items-center justify-center sm:justify-start gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all duration-150",
                  isActive
                    ? "border-primary bg-primary/10 text-primary shadow-2xs dark:bg-blue-500/15 dark:text-blue-400"
                    : isCompleted
                    ? "border-emerald-200 bg-emerald-50/60 text-emerald-700 hover:border-emerald-300 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300 cursor-pointer"
                    : "border-border bg-surface text-muted-foreground/70 cursor-not-allowed"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px]",
                    isActive
                      ? "bg-primary text-white"
                      : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-surface-subtle text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Icon className="h-3 w-3" />
                  )}
                </span>
                <span className="hidden sm:inline truncate">{s.short}</span>
              </button>
            );
          })}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
          />
        </div>
      </div>

      {/* Step Card */}
      <Card className="p-6 sm:p-8 overflow-visible">
        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              initial={{ opacity: 0, x: direction * 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -20 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              {/* STEP 1: Type & Basics */}
              {step === 0 && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Listing Type *
                    </label>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(["lost", "found"] as const).map((t) => {
                        const active = selectedType === t;
                        return (
                          <motion.button
                            key={t}
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setValue("type", t)}
                            className={cn(
                              "rounded-xl border p-4 text-left transition-all cursor-pointer",
                              active
                                ? t === "lost"
                                  ? "border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 ring-2 ring-rose-500/30 shadow-xs"
                                  : "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-500/30 shadow-xs"
                                : "border-border bg-surface hover:border-slate-300 dark:hover:border-slate-700 hover:bg-surface-subtle/40"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                                {t === "lost" ? (
                                  <Search className="h-4 w-4 text-rose-500" />
                                ) : (
                                  <Sparkles className="h-4 w-4 text-emerald-500" />
                                )}
                                {t === "lost"
                                  ? "I Lost Something"
                                  : "I Found Something"}
                              </span>
                              {active && (
                                <span
                                  className={cn(
                                    "flex h-5 w-5 items-center justify-center rounded-full text-white",
                                    t === "lost"
                                      ? "bg-rose-500"
                                      : "bg-emerald-500"
                                  )}
                                >
                                  <Check className="h-3 w-3" />
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                              {t === "lost"
                                ? "Post a missing report & get instant alerts when a matching find is logged."
                                : "List a found item safely so the rightful owner can verify proof."}
                            </p>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Item Title *
                    </label>
                    <Input
                      placeholder="e.g., Matte Black Hydro Flask 32oz or Silver USB-C Hub"
                      {...register("title")}
                    />
                    {errors.title && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.title.message}
                      </p>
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
                          options={ITEM_CATEGORIES.map((c) => ({
                            value: c,
                            label: c,
                          }))}
                        />
                      )}
                    />
                    {errors.category && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.category.message}
                      </p>
                    )}
                  </div>
                </>
              )}

              {/* STEP 2: Where & When */}
              {step === 1 && (
                <>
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
                            options={CAMPUS_LOCATIONS.map((l) => ({
                              value: l,
                              label: l,
                            }))}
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
                      Specific Spot (optional)
                    </label>
                    <Input
                      placeholder="e.g., 3rd Floor Quiet Wing — Desk 14, or Room E-201"
                      {...register("specificLocation")}
                    />
                  </div>

                  {selectedType === "found" && (
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">
                        Where is the item currently held? (optional)
                      </label>
                      <Input
                        placeholder="e.g., Turned in to Main Library Information Desk"
                        {...register("custodyLocation")}
                      />
                    </div>
                  )}
                </>
              )}

              {/* STEP 3: Description & Photo */}
              {step === 2 && (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-sm font-medium text-foreground">
                        Identifying Description *
                      </label>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {descriptionVal.length} / 800
                      </span>
                    </div>
                    <Textarea
                      rows={4}
                      placeholder={
                        selectedType === "found"
                          ? "Describe general color, brand, and condition. Tip: Hold back 1–2 private details (serial number, initials, contents) so claimants can prove ownership."
                          : "Describe color, brand, stickers, scratches, or distinctive features so finders can confirm a match."
                      }
                      {...register("description")}
                    />
                    {errors.description && (
                      <p className="mt-1 text-xs text-rose-600">
                        {errors.description.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Attach a Photo (optional, max 2 MB)
                    </label>
                    {imagePreview ? (
                      <div className="relative overflow-hidden rounded-xl border border-border bg-surface-subtle">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imagePreview}
                          alt="Upload preview"
                          className="max-h-60 w-full object-contain"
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
                      <label className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/50 px-6 py-8 text-center transition-all hover:border-primary/60 hover:bg-surface-subtle/40">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-subtle text-muted-foreground transition-transform group-hover:scale-110 group-hover:text-primary">
                          <ImagePlus className="h-5 w-5" />
                        </div>
                        <span className="mt-2.5 text-sm font-medium text-foreground">
                          Click to upload a photo
                        </span>
                        <span className="mt-0.5 text-xs text-muted-foreground">
                          JPG, PNG, or WebP · Optional — you can continue without one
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
                </>
              )}

              {/* STEP 4: Handover & Live Review Preview */}
              {step === 3 && previewValues && (
                <>
                  <div>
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

                  {/* Live Catalog Preview Card */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Live Catalog Preview
                      </span>
                      <button
                        type="button"
                        onClick={() => goToStep(0)}
                        className="text-xs font-medium text-primary hover:underline cursor-pointer"
                      >
                        Edit details
                      </button>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-border bg-background/70">
                      <div className="flex flex-col sm:flex-row">
                        <div className="relative h-36 sm:h-auto sm:w-40 shrink-0 bg-surface-subtle">
                          {imagePreview ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={imagePreview}
                              alt={previewValues.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-muted-foreground p-4">
                              <CategoryFallbackIcon
                                category={previewValues.category}
                                className="h-8 w-8 opacity-70"
                              />
                              <span className="text-[11px]">No photo</span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 p-4 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge
                              variant={
                                previewValues.type === "lost" ? "lost" : "found"
                              }
                              className="uppercase text-[10px]"
                            >
                              {previewValues.type}
                            </Badge>
                            <Badge variant="default" className="text-[10px]">
                              {previewValues.category}
                            </Badge>
                          </div>

                          <h3 className="text-base font-semibold text-foreground">
                            {previewValues.title}
                          </h3>

                          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {previewValues.description}
                          </p>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-primary" />
                              {previewValues.location}
                              {previewValues.specificLocation
                                ? ` · ${previewValues.specificLocation}`
                                : ""}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-primary" />
                              {formatDateTime(previewValues.occurredAt)}
                            </span>
                          </div>

                          {previewValues.custodyLocation && (
                            <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              <Building2 className="h-3.5 w-3.5" />
                              Held at: {previewValues.custodyLocation}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Wizard Footer Controls */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
            {step > 0 ? (
              <Button type="button" variant="outline" onClick={handlePrev}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < STEPS.length - 1 ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleNext}
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" variant="primary" size="lg">
                <CheckCircle2 className="h-4 w-4" />
                Publish Listing
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function SubmitItemPage() {
  return (
    <WorkspaceShell mode="user">
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl space-y-5">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        }
      >
        <SubmitItemWizard />
      </Suspense>
    </WorkspaceShell>
  );
}
