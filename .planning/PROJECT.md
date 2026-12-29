# Project: PPKASN Corporate TV Display

## What This Is
A full-stack, real-time television display dashboard system for the Indonesian Ministry of State Secretariat (Kemensetneg) PPKASN. It combines manual weekly agenda inputs and employee leave lists entered via a secure CMS admin panel with automated weather forecasts, prayer times, and room bookings from internal systems.

## Core Value
Continuous, reliable, and highly legible information broadcast on TV displays across different physical locations, manageable directly via a secure CMS admin panel (Single Source of Truth).

## Current State
- **Active Version**: v7.0 (UI Audit Remediation & Design System Hardening - Shipped 2026-12-29)
- **Summary**: Completed Phases 9 to 11 plus integration gap closure (`ae820dc`), remediating all 37 `antislop-ui` code-audit findings, live visual QA bugs, WCAG AA contrast, full keyboard/ARIA semantics, unified `Manrope` + `lucide-react` light Sky Blue `DESIGN.md`, dynamic `Asia/Jakarta` defaults, honest ticker fallbacks, and dead code removal.
- **Next Milestone Goals**: Pending next `/gsd-new-milestone` (candidate backlog: Google Cloud Console origin `http://localhost:6002` config, moving `EMPLOYEE_LIST` to PostgreSQL, pruning unused backend/frontend legacy helpers, externalizing `docker-compose.yml` DB password).

## Requirements

### Validated
- **V-1**: Public display routes for schedules, prayer times, weather, and scrolling tickers.
- **V-2**: Secure CMS admin panel with email verification and Google OAuth login.
- **V-3**: Two-week activity agenda rolling carousel with horizontal sliding transitions.
- **V-4**: Large-text, high-contrast, borderless UI/UX television accessibility.
- **V-5**: Deprecated and disabled Google Slides scraper boot synchronization and scheduler.
- **V-6**: Simplified CMS Admin UI with "Dashboard Ringkasan" statistics overview panel.
- **V-7**: Clean Google OAuth-only authentication portal with email login removed.
- **V-8**: Local Jakarta time date filtering to filter out passed employee leaves from display agenda.
- ✓ **MOB-01**: Responsivitas Agenda Display (Opsi 2) — v4.0
- ✓ **MOB-02**: Responsivitas CMS Admin Portal — v4.0
- ✓ **LVARCH-01**: Skema database EmployeeLeave dengan status isArchived — v5.0 (Phase 6)
- ✓ **LVARCH-02**: Filter data cuti di display agenda public (sembunyikan data diarsipkan) — v5.0 (Phase 6)
- ✓ **LVARCH-03**: Filter data cuti di admin GET (active/archived/all) — v5.0 (Phase 6)
- ✓ **LVARCH-04**: Soft-delete data cuti pada DELETE endpoint — v5.0 (Phase 6)
- ✓ **LVARCH-05**: Endpoint restore/unarchive data cuti — v5.0 (Phase 6)
- ✓ **LVARCH-06**: Frontend API client updated with helper and aliases — v5.0 (Phase 7)
- ✓ **LVARCH-07**: CMS UI splits lists into "Cuti Aktif" and "Cuti Terarsip" — v5.0 (Phase 7)
- ✓ **LVARCH-08**: CMS UI replaces Hapus with Arsipkan action & modal — v5.0 (Phase 7)
- ✓ **LVARCH-09**: CMS UI adds Pulihkan action & modal for archived leaves — v5.0 (Phase 7)
- ✓ **TICK-01**: Implementasi custom hook `useTickerData.ts` di `frontend-display/src/hooks/` dengan polling periodik (60s). — v6.0 (Phase 8)
- ✓ **TICK-02**: Integrasi `AnnouncementTicker.tsx` dengan `useTickerData` hook dan penanganan state loading/error. — v6.0 (Phase 8)
- ✓ **TICK-03**: Pengujian unit test untuk `useTickerData` dan `AnnouncementTicker` component. — v6.0 (Phase 8)
- ✓ **QUAL-01..02, DATA-01, ASSET-01, MOB-03..07**: Zero-warning CI build, valid Tailwind tokens, honest ticker fallbacks, resized PWA icons, native mobile scroll, non-overlapping flex shell, two-row mobile ticker, compact `HourlyWeather`, touch targets & alignment. — v7.0 (Phase 9)
- ✓ **A11Y-01..05**: Verified WCAG AA contrast, complete empty/loading/error/submitting states, `:focus-visible`, `cursor: pointer`, reduced-motion + pause controls, accessible `ConfirmModal`, keyboard ARIA combobox, dynamic `document.title`, sequential headings. — v7.0 (Phase 10)
- ✓ **DSGN-01..06**: Root `DESIGN.md`, light Sky Blue `/admin` login, `Manrope` + `lucide-react` unification, glass/motion caps, dynamic `Asia/Jakarta` `cutiMonth`, Bahasa Indonesia copy, media dimensions & hero iframe fix, 11 dead files deleted. — v7.0 (Phase 11)

### Active
- None (Milestone v7.0 completed. Use `/gsd-new-milestone` to define new requirements).

### Out of Scope
- Google Slides scraping and synchronization (Deprecated).
- Hard delete from CMS UI (To maintain audit log integrity).

## Context
- **tv spec**: wall-displays viewed from a distance (mouse-free).
- **input method**: 100% manual CRUD overrides inside the CMS.
- **codebase**: ~5,355 LOC of TypeScript/React. Running backend (Express, Prisma, PostgreSQL) and frontend (React, TailwindCSS) inside Docker containers.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Side-by-Side Bento Grid | Combines weekly activities and leave lists on one screen to avoid cycling delays | Shipped |
| Custom HMAC-SHA256 Auth | Built-in Node crypto avoids external dependencies | Shipped |
| Horizontal Sliding Carousel | Displays 2 weeks of data dynamically without shrinking font size | Shipped |
| CMS Single Source of Truth | Deprecates scraper to allow full, reliable manual scheduling control | Shipped |
| Google OAuth Only Login | Simplifies admin auth security flow and removes email login friction | Shipped |
| Local Time Date Filtering | Ensures passed leave dates are auto-hidden on display client | Shipped |
| Cuti Soft-Delete & Restore API | Performs soft-delete on DELETE and restore on POST /restore to preserve employee leave logs | Shipped in v5.0 |
| Custom Modal Confirmations | Replaced simple window.confirm with Tailwind modal overlays for a premium, unified user experience | Shipped in v5.0 |
| Ticker Polling Stale Fallback | Retains last successful ticker data on fetch failure to keep footer running continuously | Shipped in v6.0 |
| No background refresh loading flicker | Skip resetting loading state to true on background refetch timer to prevent visual screen flickering | Shipped in v6.0 |
| Flex-column non-fixed layout shell | Eliminates fixed Header/Footer overlap mathematically across desktop and mobile while restoring native vertical scrolling | Shipped in v7.0 |
| Honest empty ticker fallbacks | Emits `""` on upstream API failure instead of hardcoded fake rates/weather, and avoids caching all-empty failure states | Shipped in v7.0 |
| Unified light Sky Blue `DESIGN.md` | Single `Manrope` font, `lucide-react` icons, light `/admin` login, and `Header`-only `backdrop-blur` | Shipped in v7.0 |
| Stable `ConfirmModal` ref pattern | Prevents 1s `useClock` parent re-renders from hijacking dialog focus or corrupting focus return target | Shipped in v7.0 |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-29 after shipping Milestone v7.0*
