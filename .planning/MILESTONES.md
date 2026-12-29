# Milestones

## v7.0 UI Audit Remediation & Design System Hardening (Shipped: 2026-12-29)

**Phases completed:** 3 phases, 3 plans (plus integration gap-closure commit `ae820dc`)

**Key accomplishments:**

- Fixed CI build ESLint warnings, non-existent Tailwind classes (`border-3`, `cyan-850`, `slate-*50`), fabricated ticker fallbacks, PWA icon sizes (`192x192`, `512x512`), mobile scrolling, header overlap, two-row mobile ticker, and compact `HourlyWeather` on `/agenda`.
- Verified WCAG AA contrast (`>= 5.02:1` on updated pairings) with `contrast-check.py`, added complete empty/loading/error/submitting states, `:focus-visible`, `cursor: pointer`, `prefers-reduced-motion` + pause controls, accessible `ConfirmModal`, keyboard ARIA combobox, `htmlFor`/`id`, dynamic `document.title`, and sequential headings.
- Published root `DESIGN.md`, unified `/admin` login to light Sky Blue, standardized on `Manrope` + `lucide-react`, removed glass/loop bloat, localized Bahasa Indonesia copy with dynamic `Asia/Jakarta` `cutiMonth`, and removed 11 dead prototype files including fabricated `OfficeStatus.tsx`.
- Passed integration checker gap closure, 10/10 frontend test suites (34/34 tests), zero-warning `CI=true npm run build`, Docker rebuild, and full live Chrome visual QA.

---

## v6.0 Running Text Footer & Ticker Polling (Shipped: 2026-08-03)

**Phases completed:** 1 phases, 1 plans, 3 tasks

**Key accomplishments:**

- Custom React hook useTickerData implemented with 60s polling and stale data fallback, integrated into AnnouncementTicker component with loading/error UI states and unit tested successfully.

---

## v5.0 Cuti Archiving (Shipped: 2026-07-07)

**Phases completed:** 2 phases, 2 plans, 6 tasks

**Key accomplishments:**

- Successfully implemented the database schema modifications, migration execution, and CRUD API handlers to support employee leave archiving and display filtering.
- CMS Admin UI update replacing hard delete with soft-delete archive, custom modal overlays, and tabs filtering

---

## v4.0 Mobile Responsiveness (Shipped: 2026-07-02)

**Phases completed:** 3 phases, 5 plans, 12 tasks

**Key accomplishments:**

- Established automated mobile-responsiveness unit tests and styled the TV Agenda display Header component to stack vertically on mobile screens.
- Applied mobile layout responsiveness to the main display application canvas and adapted child widgets for mobile layout structures.
- Implemented layout responsiveness, layout stacking, compact typography, and manual week cycle interactions in the public TV Agenda component.
- Successfully implemented the collapsible sidebar navigation drawer with hamburger toggle button, closing animation, and overlay backdrop for mobile/tablet screens in the CMS Admin panel.
- Successfully refactored the CMS Admin statistics cards, forms, list tables, and interactive elements to be fully mobile-responsive and touch-friendly, with complete unit test coverage.

---
