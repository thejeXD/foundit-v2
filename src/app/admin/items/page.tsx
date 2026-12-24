"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ExternalLink,
  Flag,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { ItemStatusBadge } from "@/components/items/item-card";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from "@/lib/constants";
import { Item } from "@/types/retrieve";
import { formatDateShort } from "@/lib/utils";

export default function AdminItemsPage() {
  const { state, getUserById, updateItem, setItemStatus } = useRetrieveStore();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<Item | null>(null);

  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editStatus, setEditStatus] = useState<Item["status"]>("active");
  const [editDesc, setEditDesc] = useState("");

  const reportCountMap = useMemo(() => {
    const map = new Map<string, number>();
    state.reports.forEach((r) => {
      if (r.status === "open" || r.status === "reviewing") {
        map.set(r.itemId, (map.get(r.itemId) ?? 0) + 1);
      }
    });
    return map;
  }, [state.reports]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.items.filter((i) => {
      if (i.status === "removed") return false;
      if (typeFilter !== "all" && i.type !== typeFilter) return false;
      if (statusFilter !== "all" && i.status !== statusFilter) return false;
      if (q) {
        const hay = `${i.refCode} ${i.title} ${i.location} ${i.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.items, query, typeFilter, statusFilter]);

  const openEdit = (item: Item) => {
    setEditing(item);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditLocation(item.location);
    setEditStatus(item.status);
    setEditDesc(item.description);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = updateItem(editing.id, {
      title: editTitle.trim(),
      category: editCategory,
      location: editLocation,
      status: editStatus,
      description: editDesc.trim(),
    });
    if (!res.ok) {
      toast.error(res.message ?? "Update failed.");
      return;
    }
    toast.success(`Updated ${editing.refCode}`);
    setEditing(null);
  };

  return (
    <WorkspaceShell mode="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            All Listings Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Edit, archive, restore, or remove any listing across the campus
            catalog.
          </p>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search RTV code, title, location..."
                className="pl-9"
              />
            </div>
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="found">Found</option>
              <option value="lost">Lost</option>
            </Select>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="claimed">Claim Pending</option>
              <option value="resolved">Returned</option>
              <option value="archived">Archived</option>
            </Select>
          </div>
        </Card>

        {/* Responsive Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-subtle/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Type &amp; Status</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Poster</th>
                  <th className="px-4 py-3">Flags</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => {
                  const poster = getUserById(item.userId);
                  const openFlags = reportCountMap.get(item.id) ?? 0;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-surface-subtle/30 transition-colors"
                    >
                      <td className="px-4 py-3.5 max-w-xs">
                        <p className="font-mono text-[11px] text-primary font-semibold">
                          {item.refCode}
                        </p>
                        <p className="truncate font-medium text-foreground">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.category} · {formatDateShort(item.occurredAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            variant={item.type === "lost" ? "lost" : "found"}
                            className="uppercase text-[10px]"
                          >
                            {item.type}
                          </Badge>
                          <ItemStatusBadge status={item.status} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground block">
                          {item.location}
                        </span>
                        {item.specificLocation}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {poster
                          ? `${poster.firstName} ${poster.lastName}`
                          : "Unknown"}
                      </td>
                      <td className="px-4 py-3.5">
                        {openFlags > 0 ? (
                          <Link href="/admin/reports">
                            <Badge variant="danger" className="text-[11px]">
                              <Flag className="h-3 w-3" />
                              {openFlags}
                            </Badge>
                          </Link>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link href={`/items/${item.id}`}>
                            <Button variant="ghost" size="icon" title="Inspect">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Edit listing"
                            onClick={() => openEdit(item)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          {item.status === "archived" ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Restore listing"
                              onClick={() => {
                                setItemStatus(item.id, "active");
                                toast.success(`Restored ${item.refCode}`);
                              }}
                            >
                              <RotateCcw className="h-3.5 w-3.5 text-emerald-600" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Archive listing"
                              onClick={() => {
                                setItemStatus(item.id, "archived");
                                toast.info(`Archived ${item.refCode}`);
                              }}
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Soft remove listing"
                            onClick={() => {
                              setItemStatus(item.id, "removed");
                              toast.info(`Removed ${item.refCode}`);
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit Listing ${editing?.refCode ?? ""}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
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
              <label className="block text-sm font-medium mb-1">Location</label>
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
            <label className="block text-sm font-medium mb-1">Status</label>
            <Select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as Item["status"])}
            >
              <option value="active">Active</option>
              <option value="claimed">Claim Pending</option>
              <option value="resolved">Returned</option>
              <option value="archived">Archived</option>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <Textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-2">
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
