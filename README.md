<div align="center">

<img src="public/favicon.svg" width="88" height="88" alt="SCHEDULA Logo" />

# SCHEDULA

**Smart Academic Class & Room Scheduling System — Pure-White Page-by-Page Showcase & Role-Based Workspace**

[![version](https://img.shields.io/badge/version-v2.0.0-FF6B1A?style=flat-square&labelColor=0F1117)](package.json)
[![react](https://img.shields.io/badge/react-18.3-FF6B1A?style=flat-square&logo=react&logoColor=white&labelColor=0F1117)](package.json)
[![vite](https://img.shields.io/badge/vite-5.4-FF8C3B?style=flat-square&logo=vite&logoColor=white&labelColor=0F1117)](vite.config.ts)
[![typescript](https://img.shields.io/badge/typescript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white&labelColor=0F1117)](tsconfig.json)
[![tailwind](https://img.shields.io/badge/tailwindcss-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white&labelColor=0F1117)](tailwind.config.js)
[![motion](https://img.shields.io/badge/framer--motion-11.15-FF6B1A?style=flat-square&logo=framer&logoColor=white&labelColor=0F1117)](package.json)
<br />
[![storage](https://img.shields.io/badge/storage-localStorage%20(Zero%20Backend)-10B981?style=flat-square&labelColor=0F1117)](src/store/schedulaStore.tsx)
[![theme](https://img.shields.io/badge/theme-Pure--White%20Light%20Mode-F8F9FB?style=flat-square&labelColor=0F1117)](src/index.css)
[![programs](https://img.shields.io/badge/programs-5%20Academic%20Departments-FF6B1A?style=flat-square&labelColor=0F1117)](src/store/seedData.ts)

[Quick Start](#quick-start) · [Features](#features) · [Role Portals](#role-portals--demo-accounts) · [Conflict Shield](#conflict-detection--resolution) · [Project Structure](#project-structure) · [Deploy to Vercel](#deploy-to-vercel)

</div>

---

**SCHEDULA** is a unified academic class, faculty, and room scheduling web application built in **Pure-White Light Mode** with warm **Solar-Orange lighting animations**. Designed with a viewport-locked **7-page showcase deck** (no vertical scrolling on desktop) and three dedicated role workspaces (**Admin**, **Faculty**, and read-only **Student**), it validates every class slot against room, instructor, and section overlaps before syncing timetables across the entire campus via reactive `localStorage` persistence—requiring zero external backend.

<div align="center">

| Page-by-Page Showcase | 3-Way Conflict Shield | Role-Based Portals | Zero-Backend Persistence |
| :---: | :---: | :---: | :---: |
| **7 Viewport-Locked Pages** | **Room · Faculty · Section** | **Admin · Faculty · Student** | **Reactive `localStorage`** |
| Solar horizon arc, cursor spotlights, downward amber beam & floating page dock | Live overlap warnings on create/edit + 1-click Auto-Resolve & Re-Scan | Full Admin CRUD, Faculty request submission & strictly read-only Student views | Seeded with 5 programs, 6 sections, 6 faculty, 7 rooms, 10 subjects & 15 classes |

</div>

<p align="center">
  <img src="docs/schedula-preview.png" alt="SCHEDULA — Pure-White Page-by-Page Showcase Preview" width="100%" />
</p>

## Quick Start

**Requirements:** Node.js `>= 18` and npm.

```bash
git clone https://github.com/miccyyxxmhrga01/schedula.git
cd schedula
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser, or build the production bundle with:

```bash
npm run build
```

---

## Features

- **7-Page Viewport-Locked Showcase (`100dvh`):** Navigate page-by-page using the floating solar-underline top links, centered bottom page dock (`Prev` / dots / `Next`), `ArrowLeft` / `ArrowRight` keys, or debounced mouse-wheel stepping—never scrolling a long landing page on desktop.
- **Pure-White Solar Lighting System:** Built exclusively in `#FFFFFF` light mode with `#FF6B1A` solar-orange illumination—featuring a curved `SolarHorizon` arc, cursor-tracking `SpotlightCard` halos, a downward volumetric amber light beam, concentric animated conflict-shield rings, and bottom solar underglows.
- **Admin Master Timetable & Full CRUD:** Manage `Schedules` (Monday–Saturday visual [TimetableGrid](src/components/app/TimetableGrid.tsx) + filterable table view), `Conflicts`, `Requests`, `Faculty`, `Classrooms`, `Subjects`, `Sections`, `Departments`, and `Users` inside a clean grouped sidebar.
- **Live 3-Way Conflict Shield:** Automatically detects overlapping intervals across classrooms, faculty members, and student sections while editing schedules, plus a Conflict Center with `Re-Scan All` and `Auto-Resolve`.
- **Faculty Teaching Hub & Request Sync:** Instructors view their assigned weekly timetable, monitor assigned units vs. max load, and submit `Room Change`, `Time Reschedule`, or `Extra Session` requests that appear immediately in the Admin approval queue.
- **Strictly Read-Only Student Portal:** Filtered to the logged-in student's assigned section (e.g., `BSCS-3A`), displaying enrolled subjects, today's timeline, and the weekly class schedule with zero edit or delete controls.
- **3-Step Account Registration & Session Isolation:** Register new Admin, Faculty, or Student accounts with dynamic department and section dropdowns, autofill demo credentials cleanly on the Sign In screen, inspect role-aware alerts via the Notification Bell, and update profile or password in the slide-in Account Settings drawer.

---

## Role Portals & Demo Accounts

Sessions remain strictly locked to the signed-in user role until you explicitly click **Sign Out** (no in-app user or role switching). On the Sign In screen, click any demo credential card to autofill the form, then click **Sign In**:

| Role | Username | Password | Scope |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin01` | `admin123` | Dr. Arthur Santos — Full timetable CRUD, conflict resolution, request approvals & directory |
| **Faculty** | `faculty01` | `faculty123` | Dr. Elena Reyes — Personal weekly timetable, unit load tracker & change requests |
| **Student** | `student01` | `student123` | Mia Santos (`BSCS-3A`) — Read-only section schedule & enrolled subjects |

<p align="center">
  <img src="docs/schedula-dashboard.png" alt="SCHEDULA — Admin Portal Executive Overview" width="100%" />
</p>

---

## Conflict Detection & Resolution

SCHEDULA enforces conflict-free scheduling directly inside [schedulaStore.tsx](src/store/schedulaStore.tsx):

- **Overlap Detection (`checkScheduleConflicts`):** Checks active schedules on the same `dayOfWeek` where `startA < endB && startB < endA` across three dimensions:
  1. **Room Overlap** — Prevents double-booking the same classroom.
  2. **Faculty Overlap** — Prevents assigning one instructor to two simultaneous classes.
  3. **Section Overlap** — Prevents scheduling two concurrent subjects for the same student section.
- **Conflict Center (`Re-Scan All` & `Auto-Resolve`):** `resolveConflict` either reassigns the conflicting session to an available classroom in the same time slot or shifts it to the next conflict-free 90-minute window across Monday–Saturday.
- **Pre-Seeded Academic Programs:** Includes `BSCompSci` (Computer Science), `BSIT` (Information Technology), `BSCrim` (Criminology), `BSFT` (Food Technology), and `BSET` (Engineering Technology) defined in [seedData.ts](src/store/seedData.ts).

---

## Project Structure

```text
schedula/
├── docs/
│   ├── schedula-preview.png        # Showcase Hero preview
│   └── schedula-dashboard.png      # Admin Executive Overview preview
├── public/
│   ├── favicon.svg                 # Modular 2x2 timetable SVG emblem
│   └── images/                     # Pure-white studio visuals for Showcase Gallery
├── src/
│   ├── components/
│   │   ├── app/                    # AppShell, AdminDashboard, AdminCrudViews, FacultyPortal, StudentPortal, TimetableGrid
│   │   ├── auth/                   # AuthPage (Sign In + 3-Step Registration)
│   │   ├── brand/                  # SchedulaLogo (horizontal, stacked, mark)
│   │   └── showcase/               # ShowcaseDeck + 7 viewport-locked pages & SolarHorizon/SpotlightCard
│   ├── store/
│   │   ├── seedData.ts             # 5 departments, 6 sections, 6 faculty, 7 rooms, 10 subjects, 15 schedules
│   │   └── schedulaStore.tsx       # React Context + localStorage persistence & conflict engine
│   ├── types/
│   │   └── schedula.ts             # Strict TypeScript domain interfaces
│   ├── App.tsx                     # Hash-synced router (showcase / auth / app)
│   └── index.css                   # Pure-white tokens & solar lighting primitives
├── index.html
├── package.json
└── vite.config.ts
```

---

## Deploy to Vercel

1. Push this repository to GitHub (`node_modules/` and `dist/` are excluded by [.gitignore](.gitignore)).
2. Import `miccyyxxmhrga01/schedula` on [vercel.com](https://vercel.com) using the **Vite** framework preset.
3. Leave the build command as `npm run build` and output directory as `dist` (no environment variables required).
4. Deploy—SCHEDULA runs completely client-side with instant `localStorage` persistence.
