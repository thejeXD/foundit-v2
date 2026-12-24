"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AuditLog,
  AuditScope,
  AuditTargetType,
  Claim,
  ClaimStatus,
  Item,
  ItemReport,
  ItemStatus,
  Notification,
  NotificationType,
  ReportStatus,
  RetrieveState,
  User,
} from "@/types/retrieve";
import { createSeedState } from "@/data/seed";
import { DEMO_STATE_VERSION, DEMO_STORAGE_KEY } from "@/lib/constants";

interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  data?: T;
}

interface CreateItemInput {
  type: "lost" | "found";
  title: string;
  category: string;
  description: string;
  location: string;
  specificLocation: string;
  occurredAt: string;
  custodyLocation?: string;
  contactPreference: "in-app" | "email" | "desk";
  imageUrl?: string;
}

interface RegisterInput {
  firstName: string;
  lastName: string;
  institutionId: string;
  email: string;
  password: string;
}

interface RetrieveContextValue {
  state: RetrieveState;
  hydrated: boolean;
  currentUser: User | null;
  unreadCount: number;
  // Auth & Demo Switcher
  switchDemoUser: (userId: string | null) => void;
  login: (email: string, password: string) => ActionResult<User>;
  register: (input: RegisterInput) => ActionResult<User>;
  logout: () => void;
  resetDemoData: () => void;
  // User Profile
  updateOwnProfile: (updates: {
    firstName: string;
    lastName: string;
    department?: string;
  }) => ActionResult;
  changeOwnPassword: (newPassword: string) => ActionResult;
  archiveOwnAccount: () => ActionResult;
  // Items
  createItem: (
    input: CreateItemInput
  ) => ActionResult<{ item: Item; matches: Item[] }>;
  updateItem: (
    itemId: string,
    updates: Partial<
      Pick<
        Item,
        | "title"
        | "category"
        | "description"
        | "location"
        | "specificLocation"
        | "custodyLocation"
        | "status"
        | "type"
      >
    >
  ) => ActionResult;
  setItemStatus: (itemId: string, status: ItemStatus) => ActionResult;
  // Claims
  submitClaim: (
    itemId: string,
    proofDetails: string,
    contactNote?: string
  ) => ActionResult<Claim>;
  updateClaimStatus: (
    claimId: string,
    status: ClaimStatus,
    reviewNote?: string
  ) => ActionResult;
  // Reports
  submitReport: (
    itemId: string,
    reason: string,
    details: string
  ) => ActionResult<ItemReport>;
  updateReportStatus: (
    reportId: string,
    status: ReportStatus,
    resolutionNote?: string
  ) => ActionResult;
  // Notifications
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (notificationId: string) => void;
  // Admin User Management (Enforces strict Staff vs Admin RBAC!)
  adminUpdateUser: (
    targetUserId: string,
    updates: Partial<
      Pick<User, "firstName" | "lastName" | "email" | "institutionId" | "role" | "status" | "department">
    >
  ) => ActionResult;
  adminSendMessage: (
    targetUserId: string,
    subject: string,
    message: string
  ) => ActionResult;
  // Lookups
  getUserById: (id?: string | null) => User | undefined;
  getItemById: (id: string) => Item | undefined;
}

const RetrieveContext = createContext<RetrieveContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function nextRefCode(items: Item[]): string {
  const nums = items
    .map((i) => parseInt(i.refCode.replace(/\D/g, ""), 10))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 1048;
  return `RTV-${max + 1}`;
}

function computeFuzzyMatches(newItem: Item, existing: Item[]): Item[] {
  const oppositeType = newItem.type === "lost" ? "found" : "lost";
  const words = newItem.title
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  return existing.filter((candidate) => {
    if (candidate.id === newItem.id) return false;
    if (candidate.type !== oppositeType) return false;
    if (candidate.status !== "active") return false;
    const sameCategory = candidate.category === newItem.category;
    const sameLocation = candidate.location === newItem.location;
    const candidateText = `${candidate.title} ${candidate.description}`.toLowerCase();
    const keywordOverlap = words.some((w) => candidateText.includes(w));
    return (sameCategory && sameLocation) || (sameCategory && keywordOverlap);
  });
}

export function RetrieveStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<RetrieveState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as RetrieveState;
          if (
            parsed &&
            parsed.version === DEMO_STATE_VERSION &&
            Array.isArray(parsed.items)
          ) {
            setState(parsed);
          }
        }
      } catch {
        // Fallback to fresh seed data if storage is unavailable or corrupted
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private browsing
    }
  }, [state, hydrated]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return state.notifications.filter(
      (n) => n.userId === currentUser.id && !n.isRead
    ).length;
  }, [state.notifications, currentUser]);

  const makeLog = (
    actor: User,
    scope: AuditScope,
    action: string,
    targetType: AuditTargetType,
    targetId: string,
    details: string
  ): AuditLog => ({
    id: uid("log"),
    actorId: actor.id,
    actorName: `${actor.firstName} ${actor.lastName}`,
    actorRole: actor.role,
    scope,
    action,
    targetType,
    targetId,
    details,
    createdAt: new Date().toISOString(),
  });

  const makeNotif = (
    userId: string,
    type: NotificationType,
    title: string,
    body: string,
    linkPath?: string,
    linkLabel?: string
  ): Notification => ({
    id: uid("ntf"),
    userId,
    type,
    title,
    body,
    linkPath,
    linkLabel,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  const switchDemoUser = useCallback((userId: string | null) => {
    setState((prev) => ({
      ...prev,
      currentUserId: userId,
      users: userId
        ? prev.users.map((u) =>
            u.id === userId ? { ...u, lastLoginAt: new Date().toISOString() } : u
          )
        : prev.users,
    }));
  }, []);

  const login = useCallback(
    (email: string, password: string): ActionResult<User> => {
      const normalized = email.trim().toLowerCase();
      const found = state.users.find(
        (u) => u.email.toLowerCase() === normalized
      );
      if (!found || !password) {
        return { ok: false, message: "Invalid email or password." };
      }
      if (found.status === "archived") {
        return {
          ok: false,
          message: "This account is archived. Contact an administrator to reactivate it.",
        };
      }
      if (found.status === "suspended") {
        return { ok: false, message: "This account is currently suspended." };
      }
      setState((prev) => ({
        ...prev,
        currentUserId: found.id,
        users: prev.users.map((u) =>
          u.id === found.id
            ? { ...u, lastLoginAt: new Date().toISOString() }
            : u
        ),
      }));
      return { ok: true, data: found };
    },
    [state.users]
  );

  const register = useCallback(
    (input: RegisterInput): ActionResult<User> => {
      const emailNorm = input.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === emailNorm)) {
        return { ok: false, message: "An account with this email already exists." };
      }
      if (
        state.users.some(
          (u) =>
            u.institutionId.toLowerCase() === input.institutionId.trim().toLowerCase()
        )
      ) {
        return {
          ok: false,
          message: "This Student/Staff ID is already registered.",
        };
      }
      const now = new Date().toISOString();
      const newUser: User = {
        id: uid("usr"),
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        institutionId: input.institutionId.trim(),
        email: emailNorm,
        passwordHint: "Custom (Demo)",
        role: "user",
        status: "active",
        department: "Campus Member",
        createdAt: now,
        lastLoginAt: now,
      };
      const welcome = makeNotif(
        newUser.id,
        "system",
        "Welcome to Retrieve!",
        `Hi ${newUser.firstName}, your demo account is active. You can report lost or found items, submit verified claims, and track updates here.`,
        "/submit",
        "Report an Item"
      );
      const staffNotifs = state.users
        .filter((u) => u.role === "admin" || u.role === "staff")
        .map((admin) =>
          makeNotif(
            admin.id,
            "system",
            "New Member Registered",
            `${newUser.firstName} ${newUser.lastName} (${newUser.institutionId}) joined Retrieve.`,
            "/admin/users",
            "View Users"
          )
        );
      setState((prev) => ({
        ...prev,
        currentUserId: newUser.id,
        users: [newUser, ...prev.users],
        notifications: [welcome, ...staffNotifs, ...prev.notifications],
        auditLogs: [
          makeLog(
            newUser,
            "user",
            "register_account",
            "auth",
            newUser.id,
            `Registered new account (${newUser.email})`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true, data: newUser };
    },
    [state.users]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, []);

  const updateOwnProfile = useCallback(
    (updates: { firstName: string; lastName: string; department?: string }): ActionResult => {
      if (!currentUser) return { ok: false, message: "Sign in required." };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                firstName: updates.firstName.trim(),
                lastName: updates.lastName.trim(),
                department: updates.department?.trim() || u.department,
              }
            : u
        ),
        auditLogs: [
          makeLog(
            currentUser,
            "user",
            "update_profile",
            "user",
            currentUser.id,
            "Updated personal profile details"
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [currentUser]
  );

  const changeOwnPassword = useCallback(
    (newPassword: string): ActionResult => {
      if (!currentUser) return { ok: false, message: "Sign in required." };
      if (newPassword.length < 8) {
        return { ok: false, message: "Password must be at least 8 characters." };
      }
      setState((prev) => ({
        ...prev,
        auditLogs: [
          makeLog(
            currentUser,
            "user",
            "change_password",
            "auth",
            currentUser.id,
            "Changed account password"
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true, message: "Password updated (demo mode)." };
    },
    [currentUser]
  );

  const archiveOwnAccount = useCallback((): ActionResult => {
    if (!currentUser) return { ok: false, message: "Sign in required." };
    setState((prev) => ({
      ...prev,
      currentUserId: null,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, status: "archived" } : u
      ),
      auditLogs: [
        makeLog(
          currentUser,
          "user",
          "archive_account",
          "user",
          currentUser.id,
          "User self-archived their account"
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  }, [currentUser]);

  const createItem = useCallback(
    (input: CreateItemInput): ActionResult<{ item: Item; matches: Item[] }> => {
      if (!currentUser) {
        return { ok: false, message: "Please sign in to report an item." };
      }
      const now = new Date().toISOString();
      const newItem: Item = {
        id: uid("itm"),
        refCode: nextRefCode(state.items),
        userId: currentUser.id,
        type: input.type,
        status: "active",
        title: input.title.trim(),
        category: input.category,
        description: input.description.trim(),
        location: input.location,
        specificLocation: input.specificLocation.trim(),
        occurredAt: input.occurredAt,
        custodyLocation: input.custodyLocation?.trim() || undefined,
        contactPreference: input.contactPreference,
        imageUrl: input.imageUrl,
        createdAt: now,
        updatedAt: now,
      };

      const matches = computeFuzzyMatches(newItem, state.items);
      const newNotifications: Notification[] = [
        makeNotif(
          currentUser.id,
          "system",
          `Listing Published (${newItem.refCode})`,
          `Your ${newItem.type} item "${newItem.title}" is now live in the Retrieve catalog.`,
          `/items/${newItem.id}`,
          "View Listing"
        ),
      ];

      // Correctly cross-link matched items (fixes V1's match-link bug!)
      matches.forEach((m) => {
        newNotifications.push(
          makeNotif(
            currentUser.id,
            "match",
            `Potential Match Found (${m.refCode})`,
            `We found a ${m.type} item matching your report: "${m.title}" in ${m.location}.`,
            `/items/${m.id}`,
            "Inspect Match"
          )
        );
        if (m.userId !== currentUser.id) {
          newNotifications.push(
            makeNotif(
              m.userId,
              "match",
              `New Possible Match (${newItem.refCode})`,
              `Someone just reported a ${newItem.type} item matching "${m.title}": "${newItem.title}".`,
              `/items/${newItem.id}`,
              "View Match"
            )
          );
        }
      });

      setState((prev) => ({
        ...prev,
        items: [newItem, ...prev.items],
        notifications: [...newNotifications, ...prev.notifications],
        auditLogs: [
          makeLog(
            currentUser,
            "user",
            "submit_item",
            "item",
            newItem.refCode,
            `Submitted ${newItem.type} item: ${newItem.title}`
          ),
          ...prev.auditLogs,
        ],
      }));

      return { ok: true, data: { item: newItem, matches } };
    },
    [currentUser, state.items]
  );

  const updateItem = useCallback(
    (
      itemId: string,
      updates: Partial<
        Pick<
          Item,
          | "title"
          | "category"
          | "description"
          | "location"
          | "specificLocation"
          | "custodyLocation"
          | "status"
          | "type"
        >
      >
    ): ActionResult => {
      if (!currentUser) return { ok: false, message: "Sign in required." };
      const target = state.items.find((i) => i.id === itemId);
      if (!target) return { ok: false, message: "Item not found." };
      const isStaffOrAdmin =
        currentUser.role === "staff" || currentUser.role === "admin";
      if (target.userId !== currentUser.id && !isStaffOrAdmin) {
        return { ok: false, message: "You are not authorized to edit this item." };
      }

      const scope: AuditScope =
        target.userId === currentUser.id && !isStaffOrAdmin ? "user" : isStaffOrAdmin && target.userId !== currentUser.id ? "admin" : "user";

      setState((prev) => ({
        ...prev,
        items: prev.items.map((i) =>
          i.id === itemId
            ? { ...i, ...updates, updatedAt: new Date().toISOString() }
            : i
        ),
        auditLogs: [
          makeLog(
            currentUser,
            scope,
            "edit_item",
            "item",
            target.refCode,
            `Updated item ${target.refCode} (${updates.title ?? target.title})`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [currentUser, state.items]
  );

  const setItemStatus = useCallback(
    (itemId: string, status: ItemStatus): ActionResult => {
      if (!currentUser) return { ok: false, message: "Sign in required." };
      const target = state.items.find((i) => i.id === itemId);
      if (!target) return { ok: false, message: "Item not found." };
      const isStaffOrAdmin =
        currentUser.role === "staff" || currentUser.role === "admin";
      if (target.userId !== currentUser.id && !isStaffOrAdmin) {
        return { ok: false, message: "Unauthorized." };
      }
      if (status === "removed" && !isStaffOrAdmin) {
        return { ok: false, message: "Only Staff or Admin can remove items." };
      }
      const actionMap: Record<ItemStatus, string> = {
        active: "restore_item",
        claimed: "mark_claimed",
        resolved: "resolve_item",
        archived: "archive_item",
        removed: "remove_item",
      };
      const scope: AuditScope =
        isStaffOrAdmin && target.userId !== currentUser.id ? "admin" : "user";

      setState((prev) => ({
        ...prev,
        items: prev.items.map((i) =>
          i.id === itemId
            ? { ...i, status, updatedAt: new Date().toISOString() }
            : i
        ),
        auditLogs: [
          makeLog(
            currentUser,
            scope,
            actionMap[status],
            "item",
            target.refCode,
            `Changed status of ${target.refCode} to ${status}`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [currentUser, state.items]
  );

  const submitClaim = useCallback(
    (
      itemId: string,
      proofDetails: string,
      contactNote?: string
    ): ActionResult<Claim> => {
      if (!currentUser) {
        return { ok: false, message: "Sign in to claim an item." };
      }
      const item = state.items.find((i) => i.id === itemId);
      if (!item || item.status === "removed" || item.status === "archived") {
        return { ok: false, message: "Item is no longer available for claims." };
      }
      if (item.userId === currentUser.id) {
        return { ok: false, message: "You cannot claim your own listing." };
      }
      // Per-user uniqueness check (fixes V1's broken global LIKE check!)
      const existingClaim = state.claims.find(
        (c) =>
          c.itemId === itemId &&
          c.claimantId === currentUser.id &&
          c.status !== "withdrawn" &&
          c.status !== "rejected"
      );
      if (existingClaim) {
        return {
          ok: false,
          message: "You already have an active claim on this item.",
        };
      }

      const now = new Date().toISOString();
      const newClaim: Claim = {
        id: uid("clm"),
        itemId,
        claimantId: currentUser.id,
        status: "pending",
        proofDetails: proofDetails.trim(),
        contactNote: contactNote?.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      };

      const notifs: Notification[] = [
        makeNotif(
          currentUser.id,
          "claim",
          `Claim Submitted (${item.refCode})`,
          `Your ownership claim for "${item.title}" is pending verification.`,
          "/claims",
          "Track Claim"
        ),
        makeNotif(
          item.userId,
          "claim",
          `New Claim on ${item.refCode}`,
          `${currentUser.firstName} ${currentUser.lastName} submitted proof of ownership for "${item.title}".`,
          "/claims",
          "Review Proof"
        ),
      ];

      state.users
        .filter(
          (u) =>
            (u.role === "staff" || u.role === "admin") &&
            u.id !== item.userId &&
            u.id !== currentUser.id
        )
        .forEach((officer) => {
          notifs.push(
            makeNotif(
              officer.id,
              "claim",
              `Claim Desk Review Needed (${item.refCode})`,
              `${currentUser.firstName} ${currentUser.lastName} claimed "${item.title}".`,
              "/admin/claims",
              "Open Claims Desk"
            )
          );
        });

      setState((prev) => ({
        ...prev,
        claims: [newClaim, ...prev.claims],
        items: prev.items.map((i) =>
          i.id === itemId && i.status === "active"
            ? { ...i, status: "claimed", updatedAt: now }
            : i
        ),
        notifications: [...notifs, ...prev.notifications],
        auditLogs: [
          makeLog(
            currentUser,
            "user",
            "submit_claim",
            "claim",
            newClaim.id,
            `Submitted ownership claim for ${item.refCode} (${item.title})`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true, data: newClaim };
    },
    [currentUser, state.items, state.claims, state.users]
  );

  const updateClaimStatus = useCallback(
    (claimId: string, status: ClaimStatus, reviewNote?: string): ActionResult => {
      if (!currentUser) return { ok: false, message: "Sign in required." };
      const claim = state.claims.find((c) => c.id === claimId);
      if (!claim) return { ok: false, message: "Claim not found." };
      const item = state.items.find((i) => i.id === claim.itemId);
      if (!item) return { ok: false, message: "Associated item not found." };

      const isStaffOrAdmin =
        currentUser.role === "staff" || currentUser.role === "admin";
      const isOwner = item.userId === currentUser.id;
      const isClaimant = claim.claimantId === currentUser.id;

      if (status === "withdrawn") {
        if (!isClaimant) return { ok: false, message: "Only the claimant can withdraw." };
      } else if (!isStaffOrAdmin && !isOwner) {
        return { ok: false, message: "Unauthorized to review this claim." };
      }

      const now = new Date().toISOString();
      const nextItemStatus: ItemStatus =
        status === "completed"
          ? "resolved"
          : status === "approved"
          ? "claimed"
          : status === "rejected" || status === "withdrawn"
          ? "active"
          : item.status;

      const statusMessages: Record<ClaimStatus, string> = {
        pending: "reopened for review",
        approved: "approved! Coordinate handover at the campus Lost & Found Desk or via your contact preference.",
        rejected: "not approved based on the verification details provided.",
        completed: "marked as handed over and resolved!",
        withdrawn: "withdrawn by the claimant.",
      };

      const notif = makeNotif(
        claim.claimantId,
        "claim",
        `Claim ${status.charAt(0).toUpperCase() + status.slice(1)} (${item.refCode})`,
        `Your claim for "${item.title}" was ${statusMessages[status]}${
          reviewNote ? ` Note: "${reviewNote}"` : ""
        }`,
        "/claims",
        "View Claims"
      );

      setState((prev) => ({
        ...prev,
        claims: prev.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status,
                reviewerId: status === "withdrawn" ? c.reviewerId : currentUser.id,
                reviewNote: reviewNote?.trim() || c.reviewNote,
                updatedAt: now,
              }
            : c
        ),
        items: prev.items.map((i) =>
          i.id === item.id ? { ...i, status: nextItemStatus, updatedAt: now } : i
        ),
        notifications:
          claim.claimantId !== currentUser.id
            ? [notif, ...prev.notifications]
            : prev.notifications,
        auditLogs: [
          makeLog(
            currentUser,
            isStaffOrAdmin ? "admin" : "user",
            `${status}_claim`,
            "claim",
            claim.id,
            `Marked claim on ${item.refCode} as ${status}`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [currentUser, state.claims, state.items]
  );

  const submitReport = useCallback(
    (itemId: string, reason: string, details: string): ActionResult<ItemReport> => {
      if (!currentUser) {
        return { ok: false, message: "Sign in to report a listing." };
      }
      const item = state.items.find((i) => i.id === itemId);
      if (!item) return { ok: false, message: "Item not found." };

      const report: ItemReport = {
        id: uid("rpt"),
        itemId,
        reporterId: currentUser.id,
        reason,
        details: details.trim(),
        status: "open",
        createdAt: new Date().toISOString(),
      };

      // Privacy-safe: Notify Staff & Admin ONLY (never expose reporter identity to item owner!)
      const modNotifs = state.users
        .filter((u) => u.role === "staff" || u.role === "admin")
        .map((mod) =>
          makeNotif(
            mod.id,
            "report",
            `Moderation Flag: ${item.refCode}`,
            `Listing "${item.title}" was flagged for "${reason}". Review in the Moderation Queue.`,
            "/admin/reports",
            "Review Flag"
          )
        );

      setState((prev) => ({
        ...prev,
        reports: [report, ...prev.reports],
        notifications: [...modNotifs, ...prev.notifications],
        auditLogs: [
          makeLog(
            currentUser,
            "user",
            "report_item",
            "report",
            report.id,
            `Reported ${item.refCode} for ${reason}`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true, data: report };
    },
    [currentUser, state.items, state.users]
  );

  const updateReportStatus = useCallback(
    (
      reportId: string,
      status: ReportStatus,
      resolutionNote?: string
    ): ActionResult => {
      if (
        !currentUser ||
        (currentUser.role !== "staff" && currentUser.role !== "admin")
      ) {
        return { ok: false, message: "Staff or Admin role required." };
      }
      const report = state.reports.find((r) => r.id === reportId);
      if (!report) return { ok: false, message: "Report not found." };
      const item = state.items.find((i) => i.id === report.itemId);
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId
            ? {
                ...r,
                status,
                resolvedBy: currentUser.id,
                resolutionNote: resolutionNote?.trim() || r.resolutionNote,
                resolvedAt:
                  status === "resolved" || status === "dismissed"
                    ? now
                    : r.resolvedAt,
              }
            : r
        ),
        auditLogs: [
          makeLog(
            currentUser,
            "admin",
            `${status}_report`,
            "report",
            report.id,
            `Updated moderation report on ${item?.refCode ?? report.itemId} to ${status}`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [currentUser, state.reports, state.items]
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
  }, [currentUser]);

  const deleteNotification = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== notificationId),
    }));
  }, []);

  const adminUpdateUser = useCallback(
    (
      targetUserId: string,
      updates: Partial<
        Pick<
          User,
          | "firstName"
          | "lastName"
          | "email"
          | "institutionId"
          | "role"
          | "status"
          | "department"
        >
      >
    ): ActionResult => {
      if (
        !currentUser ||
        (currentUser.role !== "staff" && currentUser.role !== "admin")
      ) {
        return { ok: false, message: "Unauthorized." };
      }
      const target = state.users.find((u) => u.id === targetUserId);
      if (!target) return { ok: false, message: "User not found." };

      // Strict RBAC enforcement (fixes V1's critical privilege escalation bug!)
      if (currentUser.role === "staff") {
        if (target.role === "admin" || target.role === "staff") {
          return {
            ok: false,
            message: "Staff cannot modify Admin or Staff accounts.",
          };
        }
        if (updates.role && updates.role !== target.role) {
          return {
            ok: false,
            message: "Only Administrators can change account roles.",
          };
        }
      }
      if (target.id === currentUser.id && updates.status && updates.status !== "active") {
        return {
          ok: false,
          message: "You cannot archive or suspend your own active admin session.",
        };
      }

      const notif = makeNotif(
        target.id,
        "system",
        "Account Details Updated",
        `An administrator updated your account profile or status.`,
        "/settings",
        "View Settings"
      );

      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === targetUserId ? { ...u, ...updates } : u
        ),
        notifications:
          target.id !== currentUser.id
            ? [notif, ...prev.notifications]
            : prev.notifications,
        auditLogs: [
          makeLog(
            currentUser,
            "admin",
            "edit_user",
            "user",
            target.id,
            `Updated user ${target.firstName} ${target.lastName} (${Object.keys(updates).join(", ")})`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [currentUser, state.users]
  );

  const adminSendMessage = useCallback(
    (targetUserId: string, subject: string, message: string): ActionResult => {
      if (
        !currentUser ||
        (currentUser.role !== "staff" && currentUser.role !== "admin")
      ) {
        return { ok: false, message: "Unauthorized." };
      }
      const target = state.users.find((u) => u.id === targetUserId);
      if (!target) return { ok: false, message: "Recipient not found." };

      const notif = makeNotif(
        target.id,
        "admin_message",
        subject.trim(),
        message.trim(),
        "/inbox",
        "Open Inbox"
      );

      setState((prev) => ({
        ...prev,
        notifications: [notif, ...prev.notifications],
        auditLogs: [
          makeLog(
            currentUser,
            "admin",
            "message_user",
            "user",
            target.id,
            `Sent message to ${target.firstName} ${target.lastName}: "${subject.trim()}"`
          ),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true };
    },
    [currentUser, state.users]
  );

  const getUserById = useCallback(
    (id?: string | null) => state.users.find((u) => u.id === id),
    [state.users]
  );

  const getItemById = useCallback(
    (id: string) => state.items.find((i) => i.id === id),
    [state.items]
  );

  const value: RetrieveContextValue = {
    state,
    hydrated,
    currentUser,
    unreadCount,
    switchDemoUser,
    login,
    register,
    logout,
    resetDemoData,
    updateOwnProfile,
    changeOwnPassword,
    archiveOwnAccount,
    createItem,
    updateItem,
    setItemStatus,
    submitClaim,
    updateClaimStatus,
    submitReport,
    updateReportStatus,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    adminUpdateUser,
    adminSendMessage,
    getUserById,
    getItemById,
  };

  return (
    <RetrieveContext.Provider value={value}>
      {children}
    </RetrieveContext.Provider>
  );
}

export function useRetrieveStore(): RetrieveContextValue {
  const ctx = useContext(RetrieveContext);
  if (!ctx) {
    throw new Error("useRetrieveStore must be used inside RetrieveStoreProvider");
  }
  return ctx;
}
