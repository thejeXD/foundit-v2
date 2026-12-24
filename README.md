# Retrieve (Foundit V2) — Lost & Found Management Platform

> **Lost things, reliably returned.**
> A modern, zero-backend interactive showcase and reference architecture reimagining a legacy PHP/MySQL/XAMPP Lost & Found mini-capstone into a production-styled Next.js + TypeScript web application.

## Highlights

- **Interactive Showcase Mode (Zero Database Required):** Pre-seeded realistic campus Lost & Found data persisted in `localStorage`, complete with a **1-click Role Switcher** (`Guest`, `Maya — User`, `Claire — Staff`, `Devon — Admin`) and **Reset Demo** button so anyone can test every workflow immediately.
- **Photo-First Public Catalog (`/items`):** Keyword search, Lost/Found segmented tabs, normalized categories & campus building filters, grid/list toggle, and pagination — strictly hiding archived/removed listings.
- **Verified Claims Lifecycle (`/items/[id]`, `/claims`, `/admin/claims`):** Claimants submit private proof-of-ownership details; owners or Staff review, approve, reject, or confirm physical handover.
- **Privacy-Safe Moderation Queue (`/admin/reports`):** Community flags route directly to Staff & Admin without disclosing reporter identities to listing owners.
- **Strict Role-Based Access Control (`/admin/users`, `/admin/audit`):** Staff can verify claims, moderate flags, and assist regular members; role changes and Staff/Admin account mutations are enforced for Administrators only.
- **Smart Fuzzy Matching & Structured Inbox (`/submit`, `/inbox`):** Automatically detects opposite-type matches on submission and delivers XSS-safe structured notifications.
- **Light & Dark Mode:** Crisp Slate & Cobalt design system with instant theme toggle.

## Tech Stack

- **Next.js (App Router)** + **React 19** + **TypeScript**
- **Tailwind CSS v4** + custom shadcn-style UI primitives + **Lucide React**
- **Zod v4** + **React Hook Form**
- **Sonner** toast notifications + **next-themes**

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

This project requires **zero environment variables** and **zero external database configuration**:

1. Push this repository to GitHub.
2. Import it in [Vercel](https://vercel.com/new).
3. Click **Deploy** — it works out of the box!

## Want to Connect a Real Backend? (For Capstone Students)

All mutations and state reads are cleanly centralized inside `src/context/store-context.tsx` and validated via `src/lib/validations.ts`. To turn this showcase into a live multi-user app, replace the `localStorage` actions in `store-context.tsx` with Next.js Server Actions + **Supabase (PostgreSQL + Auth + Storage + RLS)**.

## Credits & Contact

Crafted by **WolfBuilds** — feel free to reach out for capstone help, custom web apps, or collaborations:

- **Website:** [https://wolfbuilds.xyz/](https://wolfbuilds.xyz/)
- **Discord:** `greywolfxd`

