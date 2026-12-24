"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Backpack,
  BookOpen,
  Clock,
  CreditCard,
  Glasses,
  Key,
  MapPin,
  Package,
  Shirt,
  Smartphone,
} from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { Item } from "@/types/retrieve";
import { cn, formatRelativeDate } from "@/lib/utils";

export function CategoryFallbackIcon({
  category,
  className = "h-10 w-10",
}: {
  category: string;
  className?: string;
}) {
  switch (category) {
    case "Electronics":
      return <Smartphone className={className} />;
    case "IDs & Cards":
      return <CreditCard className={className} />;
    case "Bags & Cases":
      return <Backpack className={className} />;
    case "Accessories":
      return <Glasses className={className} />;
    case "Keys":
      return <Key className={className} />;
    case "Documents & Books":
      return <BookOpen className={className} />;
    case "Clothing":
      return <Shirt className={className} />;
    default:
      return <Package className={className} />;
  }
}

export function ItemStatusBadge({ status }: { status: Item["status"] }) {
  const labelMap: Record<Item["status"], string> = {
    active: "Active",
    claimed: "Claim Pending",
    resolved: "Returned",
    archived: "Archived",
    removed: "Removed",
  };
  const variantMap: Record<
    Item["status"],
    "active" | "claimed" | "resolved" | "archived" | "danger"
  > = {
    active: "active",
    claimed: "claimed",
    resolved: "resolved",
    archived: "archived",
    removed: "danger",
  };
  return <Badge variant={variantMap[status]}>{labelMap[status]}</Badge>;
}

export function ItemCard({
  item,
  layout = "grid",
}: {
  item: Item;
  layout?: "grid" | "list";
}) {
  if (layout === "list") {
    return (
      <Link
        href={`/items/${item.id}`}
        className="group flex flex-col sm:flex-row items-stretch sm:items-center gap-4 rounded-xl border border-border bg-surface p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md hover:shadow-blue-500/10 active:scale-[0.99]"
      >
        <div className="relative h-36 sm:h-24 sm:w-32 shrink-0 overflow-hidden rounded-lg bg-surface-subtle">
          {item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground/60">
              <CategoryFallbackIcon category={item.category} className="h-8 w-8" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={item.type === "lost" ? "lost" : "found"} className="uppercase text-[10px]">
              {item.type}
            </Badge>
            <ItemStatusBadge status={item.status} />
            <span className="font-mono text-[11px] text-muted-foreground">
              {item.refCode}
            </span>
            <span className="text-xs text-muted-foreground">· {item.category}</span>
          </div>
          <h3 className="truncate text-base font-semibold text-foreground group-hover:text-primary transition-colors">
            {item.title}
          </h3>
          <p className="line-clamp-1 text-sm text-muted-foreground">
            {item.description}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground pt-0.5">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {item.location}
              {item.specificLocation ? ` — ${item.specificLocation}` : ""}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatRelativeDate(item.occurredAt)}
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center pr-2 text-muted-foreground group-hover:text-primary transition-colors">
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/items/${item.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:shadow-black/40 active:scale-[0.99]"
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200/70 dark:from-slate-800 dark:to-slate-900 text-muted-foreground">
            <CategoryFallbackIcon category={item.category} className="h-10 w-10 opacity-70" />
            <span className="text-xs font-medium opacity-75">{item.category}</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <Badge
            variant={item.type === "lost" ? "lost" : "found"}
            className="uppercase text-[10px] font-semibold backdrop-blur-sm shadow-2xs"
          >
            {item.type}
          </Badge>
          {item.status !== "active" && <ItemStatusBadge status={item.status} />}
        </div>

        <span className="absolute right-3 top-3 rounded-md bg-slate-950/70 px-2 py-0.5 font-mono text-[11px] font-medium text-white backdrop-blur-sm">
          {item.refCode}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80">{item.category}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatRelativeDate(item.occurredAt)}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-1 text-base font-semibold text-foreground group-hover:text-primary transition-colors">
          {item.title}
        </h3>

        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-3 mt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="truncate">{item.location}</span>
          </span>
          <span className="inline-flex items-center gap-0.5 font-medium text-primary shrink-0">
            Details
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
