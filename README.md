<div align="center">
  <img src="./public/brand/retrieve-logo.svg" alt="Retrieve — Foundit V2 Logo" width="320" />

  <h3>Lost things, reliably returned.</h3>

  <p>
    A modern, <strong>zero-backend interactive showcase</strong> of a campus Lost &amp; Found Management System —
    reimagining my <strong>2nd-year college mini-capstone system</strong>
    (<a href="https://github.com/thejeXD/founditweb"><code>founditweb</code></a>) into a clean,
    TypeScript-first Next.js architecture with verified claims, privacy-safe moderation, and strict role-based workflows.
  </p>

  <p>
    <a href="https://foundit-v2.vercel.app/"><strong>Live Demo ↗</strong></a>
    &nbsp;•&nbsp;
    <a href="#key-features"><strong>Features</strong></a>
    &nbsp;•&nbsp;
    <a href="#from-2nd-year-mini-system-to-v2"><strong>V1 vs. V2</strong></a>
    &nbsp;•&nbsp;
    <a href="#interactive-demo-personas"><strong>Demo Roles</strong></a>
    &nbsp;•&nbsp;
    <a href="#tech-stack"><strong>Tech Stack</strong></a>
    &nbsp;•&nbsp;
    <a href="#project-architecture"><strong>Architecture</strong></a>
    &nbsp;•&nbsp;
    <a href="https://wolfbuilds.xyz/"><strong>Portfolio (Wvlf)</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Zod-v4-3e67b1?logo=zod&logoColor=white" alt="Zod v4" />
    <img src="https://img.shields.io/badge/Mode-Interactive_Showcase-2563eb" alt="Interactive Showcase" />
    <a href="./LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-f4c430" alt="MIT License" />
    </a>
  </p>
</div>

---

> **Showcase & Capstone Reference Note:** Retrieve (Foundit V2) runs **100% client-side with zero database setup** (`localStorage` persistence + pre-seeded demo data) so recruiters, reviewers, and **students working on their own capstone systems** can explore every user, staff, and admin workflow immediately — or swap the centralized store layer for **Supabase / PostgreSQL** when ready for production.

---

## Table of Contents

- [From 2nd-Year Mini-System to V2](#from-2nd-year-mini-system-to-v2)
- [Key Features](#key-features)
- [Interactive Demo Personas](#interactive-demo-personas)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Local Development](#local-development)
- [Deployment (Vercel)](#deployment-vercel)
- [Connecting a Real Backend (Capstone Guide)](#connecting-a-real-backend-capstone-guide)
- [License & Credits](#license--credits)

---

## From 2nd-Year Mini-System to V2

**Foundit V1** ([`thejeXD/founditweb`](https://github.com/thejeXD/founditweb)) was originally built as a **2nd-year college mini-system** using procedural PHP, MySQL, vanilla HTML/CSS/JS, and a local XAMPP stack (`C:\xampp\htdocs\FoundIT`).

Revisiting the project with a full security, UX, and architectural audit revealed typical academic-project limitations — hardcoded XAMPP paths, copy-pasted HTML sidebars, client-side-only Staff vs. Admin checks, unauthenticated stats/log endpoints, missing claim verification states, and no moderation queue UI for flagged items.

**Retrieve (Foundit V2)** is a complete ground-up modernization solving every one of those gaps:

| Area | Foundit V1 (2nd-Year Mini-System) | Retrieve / Foundit V2 (Modernized) |
| --- | --- | --- |
| **Stack & Hosting** | Procedural PHP + MySQL + Local XAMPP (`/FoundIT/`) | **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4**, 1-click Vercel deploy |
| **Product Identity** | Generic school-project blue UI & unoptimized assets | Minimalist **Retrieve** brand (Slate & Cobalt palette, Light/Dark mode, studio photos) |
| **Public Catalog** | Plain HTML table, no text search, leaked archived/deleted items | Photo-first Grid/List catalog, live keyword search, normalized categories & zones, hides archived/removed |
| **Claim Workflow** | Single inbox notification; no status lifecycle or proof check | Dedicated **Claims Lifecycle** (`pending → approved → completed / rejected`) with private ownership proof |
| **Moderation** | `item_reports` had no Admin UI; exposed reporter email to poster | Full **Moderation Queue** (`/admin/reports`) with reporter privacy strictly protected for Staff/Admin |
| **RBAC & Audit** | Staff vs. Admin enforced only in client JS; hashes returned in API | Enforced **User < Staff < Admin** role boundaries, zero password leaks, unified filterable Audit Log |
| **Notifications** | Stored raw HTML strings in `inbox` (XSS risk & broken links) | XSS-safe structured notification payloads with typed deep links & accurate fuzzy match alerts |

---

## Key Features

### 1. Public Catalog & Item Details (`/`, `/items`, `/items/[id]`)
- **Hero Live Search & Metrics:** Search right from the landing page with real-time counts for Active Found Items, Open Lost Reports, Verified Returns, and Claims in Review.
- **Filterable Photo-First Directory:** Instant keyword search (title, description, zone, or `RTV-XXXX` reference code), `All / Found / Lost` tabs, normalized Category & Campus Location filters, status filter, sort order, Grid/List toggle, and pagination.
- **Privacy-Preserving Detail Pages:** Publicly readable without a signup wall while keeping personal contact details hidden until verification. Includes guided **Verified Claim** and **Privacy-Safe Flag** modals plus related/opposite-type match suggestions.

### 2. Personal User Workspace (`/dashboard`, `/submit`, `/my-items`, `/claims`, `/inbox`, `/settings`)
- **User Dashboard:** Personalized KPI summary, recent listings, and a **paginated personal activity log**.
- **Item Submission + Smart Matching:** Sectioned Lost/Found form with Zod validation, normalized campus categories & zones, client-side image upload preview, and **instant fuzzy opposite-type match detection** with cross-linked inbox alerts.
- **My Listings Manager:** Edit details, mark items as Returned, or Archive/Restore listings by status tab.
- **Claims Tracker:** Dual view for **My Outgoing Claims** (track status or withdraw) and **Incoming Claims** on your listings (inspect ownership proof, approve, reject, or confirm handover).
- **Structured Inbox & Settings:** Filterable notification center (`All`, `Unread`, `Claims`, `Matches`), profile updates, password strength validation, and account archiving.

### 3. Staff & Admin Moderation Console (`/admin/*`)
- **Operations Overview (`/admin`):** Role-aware KPI dashboard with live queues for pending claims, open moderation flags, and recent admin audit events.
- **Claims Verification Desk (`/admin/claims`):** Staff & Admin review claimant proof details, attach verification notes, approve/reject claims, and finalize physical desk handovers (automatically marking items `Returned`).
- **Moderation Queue (`/admin/reports`):** Review community-flagged listings, inspect private reporter metadata, dismiss or resolve flags, or archive violating listings in one click.
- **All Listings & Users RBAC (`/admin/items`, `/admin/users`):** Manage all campus items and member accounts, send direct XSS-safe inbox notices, and enforce strict **Staff vs. Admin** permission limits (Staff cannot edit Admin/Staff accounts or elevate roles).
- **Unified Audit Log (`/admin/audit`):** Searchable, filterable timeline across both Admin/Staff actions and User activity.

### 4. Interactive Showcase Mode (`DemoBar`)
- Always-accessible top utility bar allowing **1-click role switching** (`Guest`, `Maya — User`, `Claire — Staff`, `Devon — Admin`) and a **Reset** button to restore initial seeded state anytime.
- Full **Light & Dark Mode** toggle persisted via `next-themes`.

---

## Interactive Demo Personas

All changes persist in `localStorage` under `retrieve_showcase_state_v2`. Switch instantly via the top **Showcase Mode** bar or use the 1-click cards on `/login`:

| Persona | Role | Institution ID | Demo Email | Capabilities |
| --- | --- | --- | --- | --- |
| **Guest** | Unauthenticated | — | — | Browse public catalog, search/filter, view item details, test auth guards |
| **Maya Reyes** | `user` | `2024-10482` | `maya.reyes@campus.edu` | Submit items, file verified claims, flag listings, manage listings & inbox |
| **Liam Santos** | `user` | `2023-08819` | `liam.santos@campus.edu` | Secondary regular user owning several active Found listings |
| **Claire Mendoza** | `staff` | `STF-2019` | `claire.mendoza@campus.edu` | Claims Desk, Moderation Queue, listings management, assist regular users (no role elevation) |
| **Devon Cruz** | `admin` | `ADM-0001` | `devon.cruz@campus.edu` | Full platform control including role management, account status, and full Audit Log |
| **Noah Villanueva** | `user` *(archived)* | `2022-04112` | `noah.v@campus.edu` | Seeded archived account for testing reactivation & login block flows |

---

## Tech Stack

| Layer | Technology | Role |
| --- | --- | --- |
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router + Turbopack) | Routing, layouts, fast dev & static/dynamic optimization |
| **UI Library** | [React 19](https://react.dev/) + [TypeScript 5](https://www.typescriptlang.org/) | End-to-end strict typing across domain models & components |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) + `class-variance-authority` + `tailwind-merge` | Utility-first Slate & Cobalt design tokens with `.dark` class theming |
| **Icons & Feedback** | [Lucide React](https://lucide.dev/) + [Sonner](https://sonner.emilkowal.ski/) + `next-themes` | Crisp icons, toast notifications, and Light/Dark theme persistence |
| **Forms & Validation** | [React Hook Form](https://react-hook-form.com/) + [Zod v4](https://zod.dev/) | Schema-driven validation for auth, item submission, claims, and flags |
| **State & Persistence** | React Context + `localStorage` (`src/context/store-context.tsx`) | Zero-backend interactive state with deterministic seed reset |

---

## Project Architecture

```text
foundit-v2/
├── public/
│   ├── brand/
│   │   └── retrieve-logo.svg        # Vector brand lockup
│   └── items/                       # 6 minimalist studio photographs for seeded catalog items
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Landing page with live hero search & metrics
│   │   ├── items/                   # Public catalog (/items) & item details (/items/[id])
│   │   ├── about/ & faq/            # Informational & policy pages
│   │   ├── login/ & signup/         # Demo auth flows + quick-fill persona cards
│   │   ├── dashboard/               # User overview & paginated activity log
│   │   ├── submit/                  # Item submission form + fuzzy match engine
│   │   ├── my-items/                # Manage, edit, resolve, and archive own listings
│   │   ├── claims/                  # Outgoing & incoming ownership claims tracker
│   │   ├── inbox/ & settings/       # Structured notifications & profile/security settings
│   │   └── admin/                   # Staff & Admin Console (overview, claims, reports, items, users, audit)
│   ├── components/
│   │   ├── brand/                   # RetrieveLogo SVG component
│   │   ├── items/                   # Photo-first ItemCard & status badges
│   │   ├── layout/                  # DemoBar, Navbar, Footer, PublicLayout, WorkspaceShell
│   │   └── ui/                      # Composable Button, Badge, Card, Input, Select, Modal, EmptyState
│   ├── context/
│   │   └── store-context.tsx        # Centralized localStorage store, RBAC guards, fuzzy matcher
│   ├── data/
│   │   └── seed.ts                  # Realistic campus seed data factory
│   ├── lib/
│   │   ├── constants.ts             # Normalized categories, campus zones, report reasons
│   │   ├── validations.ts           # Zod v4 schemas
│   │   └── utils.ts                 # Formatting & Tailwind class helpers
│   └── types/
│       └── retrieve.ts              # Core TypeScript domain types
├── next.config.ts
└── package.json
```

---

## Local Development

### Prerequisites

- **Node.js** `>= 20` (LTS recommended)
- **npm** `>= 10`

### Setup & Commands

```bash
# Clone the repository
git clone https://github.com/thejeXD/foundit-v2.git
cd foundit-v2

# Install dependencies
npm ci

# Start the local dev server (http://localhost:3000)
npm run dev
```

### Available npm Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `next dev` | Starts the Next.js development server with Turbopack |
| `npm run lint` | `eslint` | Runs ESLint across TypeScript, React 19, and Next.js rules |
| `npm run build` | `next build` | Type-checks and builds the optimized production bundle (27 routes) |
| `npm run start` | `next start` | Serves the production build locally |

---

## Deployment (Vercel)

Because Retrieve runs as a self-contained showcase, it requires **zero environment variables** and **zero database provisioning**:

1. Push or fork this repository on GitHub.
2. Import it in **[Vercel](https://vercel.com/new)**.
3. Keep the default Next.js build settings and click **Deploy**.

---

## Connecting a Real Backend (Capstone Guide)

If you're a student or developer using Retrieve as a blueprint for a live multi-user Lost & Found deployment, the codebase is intentionally decoupled so you can wire up a managed backend cleanly:

1. **Database & Auth:** Provision a **[Supabase](https://supabase.com/)** project (PostgreSQL + Supabase Auth + Storage) and create tables mirroring `src/types/retrieve.ts` (`profiles`, `items`, `claims`, `item_reports`, `notifications`, `audit_logs`).
2. **Row Level Security (RLS):** Enforce `user < staff < admin` access policies directly in PostgreSQL so authorization never depends solely on UI state.
3. **Swap the Store Layer:** Replace the `localStorage` mutations inside [`src/context/store-context.tsx`](./src/context/store-context.tsx) with Next.js Server Actions using `@supabase/ssr` while reusing all existing Zod schemas in [`src/lib/validations.ts`](./src/lib/validations.ts).

---

## License & Credits

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.

> **Want to acquire this system or have your own custom version built?**
> Whether you represent a **school, university, organization, office, or venue** — or want a tailored full-stack web system built for your needs (custom branding, live PostgreSQL/Supabase backend, SSO, and dedicated deployment) — visit **[https://wolfbuilds.xyz/](https://wolfbuilds.xyz/)** or reach out on Discord (**`greywolfxd`**).

**Created & Modernized by [WolfBuilds (`thejeXD`)](https://wolfbuilds.xyz/)**

- **Acquire / Custom Systems:** [https://wolfbuilds.xyz/](https://wolfbuilds.xyz/)
- **Discord:** `greywolfxd`
- **GitHub:** [@thejeXD](https://github.com/thejeXD)
- **Original 2nd-Year Mini-System (V1):** [thejeXD/founditweb](https://github.com/thejeXD/founditweb)
