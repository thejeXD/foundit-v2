"use client";

import React, { useMemo, useState } from "react";
import {
  Lock,
  Mail,
  Pencil,
  Search,
  Shield,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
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
import { AccountStatus, User, UserRole } from "@/types/retrieve";
import { formatRelativeDate } from "@/lib/utils";

export default function AdminUsersPage() {
  const { state, currentUser, adminUpdateUser, adminSendMessage } =
    useRetrieveStore();

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [editing, setEditing] = useState<User | null>(null);
  const [messaging, setMessaging] = useState<User | null>(null);

  const [editFirst, setEditFirst] = useState("");
  const [editLast, setEditLast] = useState("");
  const [editRole, setEditRole] = useState<UserRole>("user");
  const [editStatus, setEditStatus] = useState<AccountStatus>("active");

  const [msgSubject, setMsgSubject] = useState("");
  const [msgBody, setMsgBody] = useState("");

  const isAdmin = currentUser?.role === "admin";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (q) {
        const hay = `${u.firstName} ${u.lastName} ${u.email} ${u.institutionId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.users, query, roleFilter]);

  const openEdit = (u: User) => {
    setEditing(u);
    setEditFirst(u.firstName);
    setEditLast(u.lastName);
    setEditRole(u.role);
    setEditStatus(u.status);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = adminUpdateUser(editing.id, {
      firstName: editFirst.trim(),
      lastName: editLast.trim(),
      role: editRole,
      status: editStatus,
    });
    if (!res.ok) {
      toast.error(res.message ?? "Action blocked by RBAC policy.");
      return;
    }
    toast.success(`Updated account for ${editFirst} ${editLast}.`);
    setEditing(null);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messaging) return;
    if (!msgSubject.trim() || !msgBody.trim()) {
      toast.error("Subject and message body are required.");
      return;
    }
    const res = adminSendMessage(messaging.id, msgSubject, msgBody);
    if (!res.ok) {
      toast.error(res.message ?? "Could not send message.");
      return;
    }
    toast.success(`Sent notice to ${messaging.firstName}'s Inbox!`);
    setMsgSubject("");
    setMsgBody("");
    setMessaging(null);
  };

  return (
    <WorkspaceShell mode="admin">
      <div className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Users &amp; Role Management
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage campus accounts, send inbox notices, and enforce strict role
              hierarchy (password hashes are never exposed).
            </p>
          </div>
          {!isAdmin && (
            <Badge variant="staff" className="self-start sm:self-auto px-3 py-1">
              <Lock className="h-3 w-3" />
              Staff View: Role changes require Admin
            </Badge>
          )}
        </div>

        <Card className="p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, campus email, or ID..."
                className="pl-9"
              />
            </div>
            <CustomSelect
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                { value: "all", label: "All Roles" },
                { value: "user", label: "Regular Users" },
                { value: "staff", label: "Staff Officers" },
                { value: "admin", label: "Administrators" },
              ]}
            />
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-subtle/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">ID Number</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((u) => {
                  const canModify = isAdmin || u.role === "user";
                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-surface-subtle/30 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-foreground">
                          {u.firstName} {u.lastName}
                          {u.id === currentUser?.id && (
                            <span className="ml-1.5 text-[11px] font-normal text-primary">
                              (You)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                        {u.institutionId}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            u.role === "admin"
                              ? "admin"
                              : u.role === "staff"
                              ? "staff"
                              : "default"
                          }
                          className="uppercase text-[10px]"
                        >
                          {u.role === "admin" && <Shield className="h-2.5 w-2.5" />}
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            u.status === "active"
                              ? "resolved"
                              : u.status === "suspended"
                              ? "danger"
                              : "archived"
                          }
                          className="capitalize"
                        >
                          {u.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatRelativeDate(u.lastLoginAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Send inbox message"
                            onClick={() => setMessaging(u)}
                          >
                            <Mail className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={!canModify}
                            title={
                              canModify
                                ? "Edit user"
                                : "Staff cannot edit Admin/Staff accounts"
                            }
                            onClick={() => openEdit(u)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          {u.status === "active" ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={!canModify || u.id === currentUser?.id}
                              title="Archive account"
                              onClick={() => {
                                const res = adminUpdateUser(u.id, {
                                  status: "archived",
                                });
                                if (!res.ok) toast.error(res.message);
                                else toast.info(`Archived ${u.firstName}'s account.`);
                              }}
                            >
                              <UserX className="h-3.5 w-3.5 text-rose-600" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={!canModify}
                              title="Reactivate account"
                              onClick={() => {
                                const res = adminUpdateUser(u.id, {
                                  status: "active",
                                });
                                if (!res.ok) toast.error(res.message);
                                else toast.success(`Reactivated ${u.firstName}!`);
                              }}
                            >
                              <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                            </Button>
                          )}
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

      {/* Edit User Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit Member — ${editing?.institutionId ?? ""}`}
        description={
          isAdmin
            ? "Administrators can update profile details, account status, and role assignments."
            : "Staff can update regular member status; role elevation is disabled."
        }
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">First Name</label>
              <Input
                value={editFirst}
                onChange={(e) => setEditFirst(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Last Name</label>
              <Input
                value={editLast}
                onChange={(e) => setEditLast(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Role</label>
              <CustomSelect
                value={editRole}
                disabled={!isAdmin}
                onChange={(val) => setEditRole(val as UserRole)}
                options={[
                  { value: "user", label: "Regular User" },
                  { value: "staff", label: "Staff" },
                  { value: "admin", label: "Admin" },
                ]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <CustomSelect
                value={editStatus}
                onChange={(val) => setEditStatus(val as AccountStatus)}
                options={[
                  { value: "active", label: "Active" },
                  { value: "archived", label: "Archived" },
                  { value: "suspended", label: "Suspended" },
                ]}
              />
            </div>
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

      {/* Send Message Modal */}
      <Modal
        open={Boolean(messaging)}
        onClose={() => setMessaging(null)}
        title={`Message ${messaging?.firstName ?? ""} ${messaging?.lastName ?? ""}`}
        description="Delivers a structured, XSS-safe notification directly to the member's Retrieve Inbox."
      >
        <form onSubmit={handleSendMessage} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <Input
              value={msgSubject}
              onChange={(e) => setMsgSubject(e.target.value)}
              placeholder="e.g., Pickup Reminder — Lost & Found Desk"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Message</label>
            <Textarea
              value={msgBody}
              onChange={(e) => setMsgBody(e.target.value)}
              placeholder="Write your notice..."
              rows={4}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMessaging(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Send to Inbox
            </Button>
          </div>
        </form>
      </Modal>
    </WorkspaceShell>
  );
}
