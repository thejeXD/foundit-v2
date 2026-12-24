export const ITEM_CATEGORIES = [
  "Electronics",
  "Personal Belongings",
  "IDs & Cards",
  "Accessories",
  "Bags & Cases",
  "Documents & Books",
  "Clothing",
  "Keys",
  "Other",
] as const;

export const CAMPUS_LOCATIONS = [
  "Main Library",
  "Engineering Building",
  "Science Hall",
  "Student Center",
  "Cafeteria",
  "Gymnasium & Court",
  "Parking & Shuttle Hub",
  "Admin Building",
  "Other",
] as const;

export const REPORT_REASONS = [
  "Inappropriate Content",
  "Spam or Scam",
  "Suspicious Claim",
  "Duplicate Listing",
  "Sensitive Information Exposed",
  "Other",
] as const;

export const CONTACT_PREFERENCES = [
  { value: "in-app", label: "In-App Claim & Inbox (Recommended)" },
  { value: "desk", label: "Campus Lost & Found Desk Handover" },
  { value: "email", label: "Institutional Email (Revealed upon approval)" },
] as const;

export const DEMO_STORAGE_KEY = "retrieve_showcase_state_v2";
export const DEMO_STATE_VERSION = 2;
