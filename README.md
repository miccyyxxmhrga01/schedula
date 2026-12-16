# SCHEDULA — Academic Scheduling System

A pure-white light-mode academic class & room scheduling web application featuring a 7-page viewport-locked product showcase with solar-orange lighting effects and a complete frontend-only scheduling workspace persisted in `localStorage`.

## Features

- **7-Page Showcase Deck:** Viewport-locked (`100dvh`) page-by-page navigation (top links, floating dock, `ArrowLeft` / `ArrowRight` keys, and debounced wheel stepping) with cursor-reactive spotlights, curved solar horizon arc, downward volumetric beam, and concentric conflict-shield rings.
- **Role-Based Portals (`localStorage`-persisted):**
  - **Admin Portal:** Executive dashboard KPIs, interactive Mon–Sat room utilization chart, weekly visual timetable & table view with real-time room/faculty/section overlap checks, Conflict Center (`Re-Scan All` & `Auto-Resolve`), Faculty request approvals, and full CRUD for Faculty, Classrooms, Subjects, Sections, Departments (`BSCompSci`, `BSIT`, `BSCrim`, `BSFT`, `BSET`), and Users.
  - **Faculty Portal:** Teaching load overview, personal weekly timetable, and schedule change request submission synced directly to Admin.
  - **Student Portal (Read-Only):** Section-filtered weekly class schedule and enrolled subjects table with zero mutation controls.
- **Authentication & Account Controls:** Sign In form with demo credential autofill helpers, 3-step account registration with dynamic department & section selection, role-aware notification bell, and slide-in Account Settings drawer.

## Demo Accounts

| Role | Username | Password | Scope |
| --- | --- | --- | --- |
| Admin | `admin01` | `admin123` | Full timetable & directory CRUD |
| Faculty | `faculty01` | `faculty123` | Dr. Elena Reyes teaching hub |
| Student | `student01` | `student123` | Mia Santos · `BSCS-3A` (read-only) |

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
