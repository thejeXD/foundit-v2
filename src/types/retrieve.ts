export type UserRole = "user" | "staff" | "admin";
export type AccountStatus = "active" | "archived" | "suspended";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  institutionId: string;
  email: string;
  passwordHint: string; // Demo showcase only — never real credentials
  role: UserRole;
  status: AccountStatus;
  department?: string;
  createdAt: string;
  lastLoginAt: string;
}

export type ItemType = "lost" | "found";
export type ItemStatus = "active" | "claimed" | "resolved" | "archived" | "removed";
export type ContactPreference = "in-app" | "email" | "desk";

export interface Item {
  id: string;
  refCode: string; // e.g., RTV-1048
  userId: string;
  type: ItemType;
  status: ItemStatus;
  title: string;
  category: string;
  description: string;
  location: string;
  specificLocation: string;
  occurredAt: string;
  custodyLocation?: string;
  contactPreference: ContactPreference;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type ClaimStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "completed"
  | "withdrawn";

export interface Claim {
  id: string;
  itemId: string;
  claimantId: string;
  status: ClaimStatus;
  proofDetails: string;
  contactNote?: string;
  reviewerId?: string;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

export interface ItemReport {
  id: string;
  itemId: string;
  reporterId: string;
  reason: string;
  details: string;
  status: ReportStatus;
  resolvedBy?: string;
  resolutionNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export type NotificationType =
  | "match"
  | "claim"
  | "report"
  | "system"
  | "admin_message";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  linkPath?: string;
  linkLabel?: string;
  isRead: boolean;
  createdAt: string;
}

export type AuditScope = "user" | "admin";
export type AuditTargetType = "item" | "claim" | "report" | "user" | "auth";

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  scope: AuditScope;
  action: string;
  targetType: AuditTargetType;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface RetrieveState {
  version: number;
  currentUserId: string | null;
  users: User[];
  items: Item[];
  claims: Claim[];
  reports: ItemReport[];
  notifications: Notification[];
  auditLogs: AuditLog[];
}
