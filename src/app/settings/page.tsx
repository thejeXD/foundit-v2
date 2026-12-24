"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, KeyRound, Save, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { Badge, Button, Card, Input, Modal } from "@/components/ui/primitives";
import { useRetrieveStore } from "@/context/store-context";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/lib/validations";

function ProfileFormSection({
  user,
  onSave,
}: {
  user: {
    firstName: string;
    lastName: string;
    email: string;
    institutionId: string;
    department?: string;
  };
  onSave: (updates: {
    firstName: string;
    lastName: string;
    department?: string;
  }) => { ok: boolean; message?: string };
}) {
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [department, setDepartment] = useState(user.department ?? "");

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      toast.error("First and last name must be at least 2 characters.");
      return;
    }
    const res = onSave({ firstName, lastName, department });
    if (!res.ok) {
      toast.error(res.message ?? "Could not update profile.");
      return;
    }
    toast.success("Profile updated.");
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-border">
        <div className="flex items-center gap-2">
          <UserIcon className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold text-foreground">
            Profile Information
          </h2>
        </div>
        <Badge variant="default" className="font-mono text-xs">
          {user.institutionId}
        </Badge>
      </div>

      <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              First Name
            </label>
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Last Name
            </label>
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Campus Email (Read-only)
            </label>
            <Input value={user.email} disabled />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Program / Department
            </label>
            <Input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g., BS Computer Science"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="sm">
            <Save className="h-4 w-4" />
            Save Profile
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const {
    currentUser,
    updateOwnProfile,
    changeOwnPassword,
    archiveOwnAccount,
  } = useRetrieveStore();

  const [archiveModalOpen, setArchiveModalOpen] = useState(false);

  const pwForm = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const onPasswordSubmit = (values: ChangePasswordValues) => {
    const res = changeOwnPassword(values.newPassword);
    if (!res.ok) {
      toast.error(res.message ?? "Failed to update password.");
      return;
    }
    toast.success("Password updated successfully.");
    pwForm.reset();
  };

  const handleArchiveAccount = () => {
    const res = archiveOwnAccount();
    if (!res.ok) {
      toast.error(res.message ?? "Could not archive account.");
      return;
    }
    toast.info("Account archived and signed out. Reset Demo anytime to restore.");
    setArchiveModalOpen(false);
    router.push("/");
  };

  return (
    <WorkspaceShell mode="user">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Account Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your campus identity, security credentials, and account status.
          </p>
        </div>

        {/* Profile */}
        {currentUser && (
          <ProfileFormSection
            key={currentUser.id}
            user={currentUser}
            onSave={updateOwnProfile}
          />
        )}

        {/* Security */}
        <Card className="p-6">
          <div className="flex items-center gap-2 pb-4 border-b border-border">
            <KeyRound className="h-4 w-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              Change Password
            </h2>
          </div>

          <form
            onSubmit={pwForm.handleSubmit(onPasswordSubmit)}
            className="mt-5 space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Current Password
              </label>
              <Input
                type="password"
                {...pwForm.register("currentPassword")}
                placeholder="Enter current password"
              />
              {pwForm.formState.errors.currentPassword && (
                <p className="mt-1 text-xs text-rose-600">
                  {pwForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  New Password
                </label>
                <Input
                  type="password"
                  {...pwForm.register("newPassword")}
                  placeholder="8+ chars, upper, number, symbol"
                />
                {pwForm.formState.errors.newPassword && (
                  <p className="mt-1 text-xs text-rose-600">
                    {pwForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Confirm New Password
                </label>
                <Input
                  type="password"
                  {...pwForm.register("confirmNewPassword")}
                  placeholder="Confirm new password"
                />
                {pwForm.formState.errors.confirmNewPassword && (
                  <p className="mt-1 text-xs text-rose-600">
                    {pwForm.formState.errors.confirmNewPassword.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="dark" size="sm">
                Update Password
              </Button>
            </div>
          </form>
        </Card>

        {/* Danger Zone */}
        <Card className="border-rose-200 dark:border-rose-900/60 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Archive Account
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Deactivate your account and sign out. An administrator can
                  reactivate it later (or click Reset in the showcase bar).
                </p>
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setArchiveModalOpen(true)}
            >
              Archive Account
            </Button>
          </div>
        </Card>
      </div>

      <Modal
        open={archiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
        title="Archive your account?"
        description="You will be signed out immediately and your account status will change to Archived."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => setArchiveModalOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleArchiveAccount}>
            Confirm Archive
          </Button>
        </div>
      </Modal>
    </WorkspaceShell>
  );
}
