# Architecture Overview

**Analysis Date:** 2026-08-03

## Architectural Pattern

The application follows a decoupled full-stack architecture optimized for 24/7 corporate TV wall displays and internal administrative management:

1. **Backend Layer:** Express REST API server backed by a PostgreSQL database via Prisma ORM, featuring headless browser scraping (Puppeteer) and automated background cron tasks (`node-cron`).
2. **Frontend Layer:** React 19 SPA (Single Page Application) with Tailwind CSS and Framer Motion, delivering responsive Bento-grid TV displays and a full-fledged CMS administration dashboard.
3. **Deployment Container Mesh:** Docker Compose orchestration containing Postgres `:6000`, Express API `:6001`, and Nginx `:6002` reverse proxying `/api/` traffic.

```
                      +-----------------------------------+
                      |      TV Display / Kiosk Web       |
                      |   (frontend-display on :6002)     |
                      +-----------------+-----------------+
                                        |
                             HTTP REST /api Calls
                                        |
                                        v
                      +-----------------+-----------------+
                      |     Nginx Reverse Proxy           |
                      |     (frontend-display container)  |
                      +-----------------+-----------------+
                                        |
                                        v
                      +-----------------+-----------------+
                      |    Express API Backend            |
                      |    (backend on :6001)             |
                      +----+-----------------------+------+
                           |                       |
            Cron / Puppeteer Scraper        Prisma ORM
                           |                       |
                           v                       v
               [ sarpras-ppkasn Portal ]     +-----+--------------+
                                             | PostgreSQL Database|
                                             | (postgres on :6000)|
                                             +--------------------+
```

## Core Subsystems & Data Flow

### 1. Data Aggregation & Display Subsystem (`/api/display`)
- **Flow:** Frontend display components poll `/api/display/data` or `/api/display/traffic` every X seconds/minutes.
- **Backend Handler:** [backend/src/routes/display.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/display.ts) fetches `Announcement`, `Meeting`, `Kpi`, `DisplaySettings`, `AgendaEvent`, `EmployeeLeave` records from Postgres.
- **Prayer Times:** Computed dynamically on-the-fly using `praytimes` in [backend/src/utils/prayerTimes.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/utils/prayerTimes.ts) for the current date/city instead of pulling from DB.

### 2. Automated Scraper Subsystem (`scraper.ts` & `slidesScraper.ts`)
- **Flow:** Boot-up trigger (10s delay) or recurring 30-minute cron job fires `scrapeMeetings()`.
- **Backend Execution:** Puppeteer launches headless Chromium in the Alpine backend container, navigates to the internal PPKASN Sarpras portal, extracts meeting/reservation rows, normalizes date/time/room data, and performs upsert operations into the `Meeting` database table.

### 3. CMS Administration & Management Subsystem (`CmsDashboard.tsx` & `/api/agenda`)
- **Flow:** Authorized administrators sign in via Google OAuth (`/api/auth/google`).
- **Authorization:** `authMiddleware` validates JWT/Google token against `ADMIN_GOOGLE_EMAIL`.
- **Management:** CRUD endpoints in [backend/src/routes/agenda.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/agenda.ts) and [backend/src/routes/sync.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/sync.ts) allow admins to manage agenda items, employee leave schedules, system settings, and trigger manual synchronization jobs.

## System Entry Points

- **Backend Server Entry:** [backend/src/index.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/index.ts) initializes Express middleware, mounts API routers, starts cron schedulers, and listens on `PORT` (6001).
- **Backend Docker Boot:** [backend/entrypoint.sh](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/entrypoint.sh) executes `npx prisma migrate deploy` prior to launching the TypeScript runtime via `tsx`.
- **Frontend App Entry:** [frontend-display/src/index.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/index.tsx) mounts `<App />` into the DOM.
- **Frontend Routing Logic:** [frontend-display/src/App.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/App.tsx) toggles between standard Bento TV view (`MeetingList`, `Header`, etc.), standalone full-screen TV view (`AgendaDashboard`), and administrative view (`CmsDashboard`) based on URL search query parameters (e.g. `?mode=agenda`, `?mode=cms`).
