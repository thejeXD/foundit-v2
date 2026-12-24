"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Filter,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/public-layout";
import { ItemCard } from "@/components/items/item-card";
import {
  Button,
  EmptyState,
  Input,
} from "@/components/ui/primitives";
import { CustomSelect } from "@/components/ui/custom-select";
import { CatalogGridSkeleton } from "@/components/ui/skeletons";
import { useRetrieveStore } from "@/context/store-context";
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const PER_PAGE = 9;

function CatalogContent() {
  const searchParams = useSearchParams();
  const { state, hydrated } = useRetrieveStore();

  const initialQuery = searchParams.get("q") ?? "";
  const initialType =
    searchParams.get("type") === "lost" || searchParams.get("type") === "found"
      ? (searchParams.get("type") as "lost" | "found")
      : "all";

  const [query, setQuery] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState<"all" | "lost" | "found">(initialType);
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"open" | "all" | "resolved">("open");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);

  // Strictly exclude archived & removed listings from public catalog (fixes V1 data leak!)
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.items
      .filter((item) => {
        if (item.status === "archived" || item.status === "removed") return false;
        if (typeFilter !== "all" && item.type !== typeFilter) return false;
        if (category !== "all" && item.category !== category) return false;
        if (location !== "all" && item.location !== location) return false;
        if (
          statusFilter === "open" &&
          item.status !== "active" &&
          item.status !== "claimed"
        ) {
          return false;
        }
        if (statusFilter === "resolved" && item.status !== "resolved") {
          return false;
        }
        if (q) {
          const hay =
            `${item.refCode} ${item.title} ${item.description} ${item.category} ${item.location} ${item.specificLocation}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ta = new Date(a.occurredAt).getTime();
        const tb = new Date(b.occurredAt).getTime();
        return sortBy === "newest" ? tb - ta : ta - tb;
      });
  }, [state.items, query, typeFilter, category, location, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredItems.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  const hasActiveFilters =
    query.trim() !== "" ||
    typeFilter !== "all" ||
    category !== "all" ||
    location !== "all" ||
    statusFilter !== "open";

  const clearFilters = () => {
    setQuery("");
    setTypeFilter("all");
    setCategory("all");
    setLocation("all");
    setStatusFilter("open");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Lost &amp; Found Catalog
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Search verified campus listings by keyword, reference code, category,
            or building zone.
          </p>
        </div>
        <Link href="/submit">
          <Button variant="primary">
            <Plus className="h-4 w-4" />
            Report an Item
          </Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 rounded-2xl border border-border bg-surface p-4 shadow-2xs space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Segmented Type Tabs */}
          <div className="inline-flex rounded-lg border border-border bg-surface-subtle p-1 shrink-0">
            {(["all", "found", "lost"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTypeFilter(t);
                  setPage(1);
                }}
                className={cn(
                  "rounded-md px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer",
                  typeFilter === t
                    ? "bg-surface text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t === "all" ? "All Items" : t}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, description, location, or RTV code..."
              className="pl-9"
            />
          </div>

          {/* Layout Toggle */}
          <div className="hidden sm:inline-flex items-center rounded-lg border border-border bg-surface-subtle p-1 shrink-0">
            <button
              type="button"
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
              className={cn(
                "rounded-md p-1.5 cursor-pointer",
                layout === "grid"
                  ? "bg-surface text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout("list")}
              aria-label="List view"
              className={cn(
                "rounded-md p-1.5 cursor-pointer",
                layout === "list"
                  ? "bg-surface text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Secondary Custom Dropdowns */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <CustomSelect
            ariaLabel="Filter by category"
            value={category}
            onChange={(val) => {
              setCategory(val);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Categories" },
              ...ITEM_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />

          <CustomSelect
            ariaLabel="Filter by location"
            value={location}
            onChange={(val) => {
              setLocation(val);
              setPage(1);
            }}
            options={[
              { value: "all", label: "All Locations" },
              ...CAMPUS_LOCATIONS.map((l) => ({ value: l, label: l })),
            ]}
          />

          <CustomSelect
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val as "open" | "all" | "resolved");
              setPage(1);
            }}
            options={[
              { value: "open", label: "Active & Pending Claims" },
              { value: "all", label: "Include Returned Items" },
              { value: "resolved", label: "Returned Only" },
            ]}
          />

          <CustomSelect
            ariaLabel="Sort order"
            value={sortBy}
            onChange={(val) => setSortBy(val as "newest" | "oldest")}
            options={[
              { value: "newest", label: "Sort: Most Recent" },
              { value: "oldest", label: "Sort: Oldest First" },
            ]}
          />
        </div>

        <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5" />
            Showing <strong className="text-foreground">{filteredItems.length}</strong>{" "}
            matching {filteredItems.length === 1 ? "listing" : "listings"}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mt-7">
        {!hydrated ? (
          <CatalogGridSkeleton count={6} />
        ) : paginated.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title="No matching listings found"
            description="Try broadening your keywords or clearing category and location filters, or report a missing item so we can alert you when a match arrives."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {hasActiveFilters && (
                  <Button variant="outline" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                )}
                <Link href="/submit?type=lost">
                  <Button variant="primary">Report Lost Item</Button>
                </Link>
              </div>
            }
          />
        ) : layout === "grid" ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginated.map((item) => (
              <ItemCard key={item.id} item={item} layout="grid" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {paginated.map((item) => (
              <ItemCard key={item.id} item={item} layout="list" />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="px-3 text-xs font-medium text-muted-foreground">
            Page {safePage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <PublicLayout>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <CatalogGridSkeleton count={6} />
          </div>
        }
      >
        <CatalogContent />
      </Suspense>
    </PublicLayout>
  );
}
