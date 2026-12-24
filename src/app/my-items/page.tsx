"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ItemStatusBadge } from "@/components/items/item-card";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from "@/lib/constants";
import { Item, ItemStatus } from "@/types/retrieve";
import { cn, formatDateShort } from "@/lib/utils";

export default function MyItemsPage() {
  const { state, currentUser, updateItem, setItemStatus } = useRetrieveStore();
  const [tab, setTab] = useState<"all" | "active" | "claimed" | "resolved" | "archived">("all");
  const [editing, setEditing] = useState<Item | null>(null);

  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editSpecific, setEditSpecific] = useState("");
  const [editCustody, setEditCustody] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const myItems = useMemo(
    () =>
      currentUser
        ? state.items.filter(
            (i) => i.userId === currentUser.id && i.status !== "removed"
          )
        : [],
    [state.items, currentUser]
  );

  const visible = useMemo(
    () => (tab === "all" ? myItems : myItems.filter((i) => i.status === tab)),
    [myItems, tab]
  );

  const openEdit = (item: Item) => {
    setEditing(item);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditLocation(item.location);
    setEditSpecific(item.specificLocation);
    setEditCustody(item.custodyLocation ?? "");
    setEditDesc(item.description);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editTitle.trim().length < 3) {
      toast.error("Title must be at least 3 characters.");
      return;
    }
    const res = updateItem(editing.id, {
      title: editTitle.trim(),
      category: editCategory,
      location: editLocation,
      specificLocation: editSpecific.trim(),
      custodyLocation: editCustody.trim() || undefined,
      description: editDesc.trim(),
    });
    if (!res.ok) {
      toast.error(res.message ?? "Update failed.");
      return;
    }
    toast.success(`Updated ${editing.refCode}`);
    setEditing(null);
  };

  const handleStatusChange = (item: Item, status: ItemStatus) => {
    const res = setItemStatus(item.id, status);
    if (!res.ok) {
      toast.error(res.message ?? "Failed to update status.");
      return;
    }
    toast.success(`${item.refCode} marked as ${status}.`);
  };

  return (
    <WorkspaceShell mode="user">
      <div className="space-y-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              My Listings
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Edit details, mark items as returned, or archive resolved posts.
            </p>
          </div>
          <Link href="/submit">
            <Button variant="primary" size="sm">
              <Plus className="h-4 w-4" />
              Report New Item
            </Button>
          </Link>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
          {(["all", "active", "claimed", "resolved", "archived"] as const).map(
            (t) => {
              const count =
                t === "all"
                  ? myItems.length
                  : myItems.filter((i) => i.status === t).length;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer",
                    tab === t
                      ? "bg-primary text-white"
                      : "bg-surface text-muted-foreground border border-border hover:text-foreground"
                  )}
                >
                  {t}
                  <span className="opacity-75">({count})</span>
                </button>
              );
            }
          )}
        </div>

        {/* Listing Rows */}
        {visible.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="h-6 w-6" />}
            title="No listings in this view"
            description="Submit a lost or found report to manage it here."
            action={
              <Link href="/submit">
                <Button variant="primary" size="sm">
                  Report an Item
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {visible.map((item) => (
              <Card
                key={item.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={item.type === "lost" ? "lost" : "found"}
                      className="uppercase text-[10px]"
                    >
                      {item.type}
                    </Badge>
                    <ItemStatusBadge status={item.status} />
                    <span className="font-mono text-xs text-muted-foreground">
                      {item.refCode}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      · {item.category} · {formatDateShort(item.occurredAt)}
                    </span>
                  </div>
                  <h2 className="truncate text-base font-semibold text-foreground">
                    {item.title}
                  </h2>
                  <p className="line-clamp-1 text-sm text-muted-foreground">
                    {item.location}
                    {item.specificLocation ? ` — ${item.specificLocation}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link href={`/items/${item.id}`}>
                    <Button variant="ghost" size="xs">
                      <ExternalLink className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => openEdit(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  {item.status !== "resolved" && (
                    <Button
                      variant="success"
                      size="xs"
                      onClick={() => handleStatusChange(item, "resolved")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Returned
                    </Button>
                  )}
                  {item.status === "archived" ? (
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => handleStatusChange(item, "active")}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => handleStatusChange(item, "archived")}
                    >
                      <Archive className="h-3.5 w-3.5" />
                      Archive
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.refCode ?? ""}`}
        description="Update listing metadata, location, or custody information."
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Title
            </label>
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Category
              </label>
              <Select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Location
              </label>
              <Select
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
              >
                {CAMPUS_LOCATIONS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Specific Spot
            </label>
            <Input
              value={editSpecific}
              onChange={(e) => setEditSpecific(e.target.value)}
            />
          </div>
          {editing?.type === "found" && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Custody Location
              </label>
              <Input
                value={editCustody}
                onChange={(e) => setEditCustody(e.target.value)}
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Description
            </label>
            <Textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </WorkspaceShell>
  );
}
