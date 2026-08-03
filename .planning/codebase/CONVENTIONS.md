# Coding Conventions & Guidelines

**Analysis Date:** 2026-08-03

## Code Style & Formatting

### 1. Naming Conventions
- **Files & Directories:**
  - Backend router and service files use `camelCase.ts` (e.g. [backend/src/routes/display.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/display.ts), [backend/src/services/slidesScraper.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/services/slidesScraper.ts)).
  - Frontend React components use `PascalCase.tsx` (e.g. [frontend-display/src/components/MeetingList.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/MeetingList.tsx)).
  - Test files mirror their target module with `.test.tsx` (e.g. [frontend-display/src/components/MeetingList.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/MeetingList.test.tsx)).
- **Variables & Functions:**
  - Variables, parameters, and function names use `camelCase` (e.g. `scrapeMeetings`, `fetchDisplayData`, `activeLayout`).
  - React component functions use `PascalCase` (e.g. `export function MeetingList()`).
- **Interfaces & Types:**
  - Interfaces and type definitions use `PascalCase` without `I` prefix (e.g. `Meeting`, `DisplayData`, `Announcement` in [frontend-display/src/types.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/types.ts)).
- **Database Schema:**
  - Prisma models use `PascalCase` (e.g. `EmployeeLeave`, `DisplaySettings`).
  - Fields in Prisma schemas use `camelCase` (e.g. `isFeatured`, `startTime`, `locationType`).

### 2. Module Organization & Imports
- **Backend Imports:** Grouped by external dependencies first (`express`, `cors`, `@prisma/client`), followed by local routes, middleware, and services using relative paths (`./routes/display`, `./prisma`).
- **Frontend Imports:** Standard React imports first (`react`, `framer-motion`), followed by UI icons (`lucide-react`), local components (`./Header`), and API services (`../api`).

## Error Handling & Logging

### Backend Error Handling
- **Async Route Protection:** Route handlers wrap asynchronous calls in `try / catch` blocks to prevent unhandled promise rejections.
- **Error Middleware:** Global Express error middleware formats and logs errors cleanly with HTTP status codes (`500 Internal Server Error`).
- **Logging Prefix:** Server logs include descriptive system tags for readability in Docker logs:
  - `[Boot]` for initialization events.
  - `[Cron]` for scheduled job runs.
  - `[Scraper]` for Puppeteer extraction status and error diagnostics.

```typescript
// Example backend logging convention from index.ts
cron.schedule("*/30 * * * *", () => {
  console.log("[Cron] Running scheduled scrape for sarpras-ppkasn...");
  scrapeMeetings().catch(console.error);
});
```

### Frontend Resilience
- **API Fallbacks:** Utility functions in [frontend-display/src/api.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/api.ts) return structured fallback objects or empty arrays when network errors occur, preventing blank white screen crashes on TV displays.
- **UI State Visuals:** Components display subtle skeleton loading indicators or fallback messaging when waiting for API responses.

## Database & Data Access Patterns

- **Prisma Singleton:** All database operations consume a single shared Prisma Client instance exported from [backend/src/prisma.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/prisma.ts).
- **Primary Keys:** Standard UUID strings generated via `@default(uuid())`.
- **Soft Deletion / Archiving:** Archived records maintain historical context via flag attributes (e.g. `isArchived Boolean @default(false)` on `EmployeeLeave`).
