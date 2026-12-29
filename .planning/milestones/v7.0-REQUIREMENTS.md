# Requirements: Milestone v7.0 UI Audit Remediation & Design System Hardening

**Defined:** 2026-12-29
**Source:** Deep `antislop-ui` code audit + live Chrome visual QA (`http://localhost:6002`)
**Core Value:** Continuous, reliable, and highly legible information broadcast on TV displays across different physical locations, manageable directly via a secure CMS admin panel (Single Source of Truth).

## v7.0 Requirements

### Gelombang 1: Blockers, Mobile Layout & Data Integrity (Phase 9)

- [x] **QUAL-01**: Production build succeeds under `CI=true npm run build` with zero ESLint warnings across `CmsDashboard.tsx` and `MeetingList.tsx`.
- [x] **QUAL-02**: All loading spinners render visibly (no `border-3`) and all non-existent Tailwind color classes (`text-cyan-850`, `text-slate-450`, `text-slate-650`, `text-slate-655`, `text-slate-850`) are replaced with valid Tailwind classes.
- [x] **DATA-01**: `backend/src/services/ticker.ts` returns empty string instead of fabricated market values (`Rp 18.000`, `IHSG 7.200`, `Emas Antam Rp 2.610.000/gr`) or fake BMKG weather text on upstream failure, and fixes `"PANTUAN LALIN"` to `"PANTAUAN LALIN"`.
- [x] **ASSET-01**: `frontend-display/public/logo192.png` and `logo512.png` are true `192x192` and `512x512` PNGs resized cleanly from `Logo-Bangga-Melayani-Bangsa.png`, and `manifest.json` `theme_color` matches `index.html` (`#296483`).
- [x] **MOB-03**: Mobile vertical scrolling works natively on `/` and `/agenda` (viewport is not trapped by global `body { overflow: hidden }`).
- [x] **MOB-04**: `Header` never overlaps `<main>` content on desktop (`1440x900`, `1280x720`) or mobile (`390x844`) across `/` and `/agenda`.
- [x] **MOB-05**: `AnnouncementTicker` footer remains legible on `390x844` mobile without crushing marquee text to `0px`, clipping logos, or pushing status off-screen.
- [x] **MOB-06**: `HourlyWeather` renders cleanly without clipping inside `/agenda` `col-span-3` (`1440x900` and `1280x720`) and fits comfortably vertically on `/` desktop.
- [x] **MOB-07**: All interactive touch targets meet `>= 44x44px` (`Minggu Ini`/`Minggu Depan`, `Cuti Aktif`/`Cuti Terarsip`), active week button hover contrast bug (`hover:bg-slate-100/50`) is fixed, mobile sidebar drawer uses `w-[min(20rem,85vw)]`, `/admin` login card has horizontal margin on `390px` mobile, `PrayerTimes` mobile row avoids lonely `ISYA` wrap, and `AgendaDashboard` column header dates align evenly across all 5 days.

### Gelombang 2: WCAG AA Contrast, UI States & Accessibility (Phase 10)

- [x] **A11Y-01**: Every text, badge, icon, and button color pairing across `/`, `/agenda`, and `/admin` meets WCAG AA (`4.5:1` normal text, `3.0:1` large text and non-text UI boundaries) verified with `contrast-check.py`, including removing `opacity-25`/`opacity-40` on empty states.
- [x] **A11Y-02**: Every data view provides complete empty, loading, and error states: `MeetingList` empty state, `HourlyWeather` loading/error, `PrayerTimes` unavailable state, `/` error retry button + auto-retry note, `CmsDashboard` separate error states (never disguised as empty), and `disabled`/loading submit & action states to prevent double submits.
- [x] **A11Y-03**: Global base CSS provides `cursor: pointer` on enabled controls (`cursor: not-allowed` on disabled), high-contrast `:focus-visible` indicator (replacing bare `focus:outline-none`), `@media (prefers-reduced-motion: reduce)` handling, and visible pause/play controls for auto-moving content longer than 5 seconds (`AnnouncementTicker`, `MeetingList`, `AgendaDashboard` carousel/cuti scroll).
- [x] **A11Y-04**: `CmsDashboard` meets full keyboard and ARIA interaction standards: `htmlFor`/`id` on all 7 inputs, `aria-label` on all icon-only buttons (`aria-hidden="true"` on icons), `<button>` backdrop + Escape/focus-return + `aria-expanded`/`aria-controls` on mobile drawer, `role="dialog"` + `aria-modal="true"` + `aria-labelledby` + Escape + focus trap/return on Archive/Restore/Delete-Agenda modals (replacing `window.confirm`), keyboard-navigable ARIA combobox for employee autocomplete, and `role="status"` toast with close button and no floating animation.
- [x] **A11Y-05**: Document and landmark semantics pass cleanly: dynamic `document.title` per route, sequential heading hierarchy (`h1` -> `h2` -> `h3`) on all routes and loading/error screens, `aria-hidden="true"` on duplicated marquee meeting cards, `aria-pressed` on week selector buttons, and zero `act()` warnings in `ResponsiveLayout.test.tsx`.

### Gelombang 3: Design System, Visual Cohesion, Performance & Cleanup (Phase 11)

- [x] **DSGN-01**: Root `DESIGN.md` documents identity, Sky Blue MD3 palette, Manrope typography, radius scale, elevation/glass dose caps, declared dials (TV: `ENERGY 2 / RHYTHM 2 / MOTION 1`, CMS: `ENERGY 1 / RHYTHM 2 / MOTION 1`), and one-line reasons for major design decisions (R-31).
- [x] **DSGN-02**: `/admin` login screen matches the light Sky Blue design identity (dark `#081e27` background and dual blurred animated orbs removed) with crisp Logo Setneg contrast.
- [x] **DSGN-03**: Active UI standardizes on `lucide-react` icons (removing `Material Symbols Outlined` font link) and `Manrope` typography (removing `Inter` and `Space Grotesk` links), with TV-legible font minimums and calm letter spacing.
- [x] **DSGN-04**: Glassmorphism (`backdrop-blur`) respects dose cap (<= 2 accent layers per screen), excessive `shadow-*` noise is reduced to intentional elevation, border radius follows a tight documented scale, `MeetingList` `scale-[1.02]` edge clipping is eliminated, endless decorative loops (`animate-bounce`, `animate-pulse`, `animate-ping`, `animate-float`) are removed, and ticker status badge accurately reflects live vs fetch-error state.
- [x] **DSGN-05**: `cutiMonth` default in `CmsDashboard.tsx` and `backend/src/routes/agenda.ts` derives dynamically from the current Jakarta month/year (no hardcoded `"Juli 2026"`), Bahasa Indonesia copy is consistent (removing `"Ether Director Dashboard"`, `"Security Gateway"`, `"Logged in as"`, `"Log Out"`, `"Weather"`, `"System Online"`, `"ALERT ACTIVE"`, outdated `"Teks Hari"` instructions, truncated placeholder text), CMS links back to `/`, every `<img>` and `<iframe>` specifies `width`/`height` (with `onError` logo fallback), and hero `VideoEmbed` removes `loading="lazy"` with a descriptive `title`.
- [x] **DSGN-06**: Dead/unused prototype components containing fabricated metrics (`OfficeStatus.tsx` with `64%`) and unused remnants (`KpiCards`, `FeaturedAnnouncement`, `FloatingPill`, `CanvaEmbed`, `Clock`, 5 stub hooks, unused `weatherCity` prop) are removed cleanly.

## Deferred / Out of Scope

- **Google Cloud Console OAuth origin allowlist (`http://localhost:6002`)**: External environment configuration returning `403` from Google GSI; cannot be fixed or bypassed in application code.
- **Migrating `EMPLOYEE_LIST` from frontend constant to PostgreSQL table**: Deferred to a future milestone to avoid unnecessary DB schema migration during UI hardening.
- **Localizing Wikimedia Logo Setneg binary file**: Preserved as existing URL with explicit dimensions and `onError` fallback text until an official local binary is supplied by the owner (R-23).
- **Hard-delete of employee leaves**: Out of scope (soft-delete archive policy from v5.0).
- **Google Slides scraping**: Deprecated in v3.0.
- **`docker-compose.yml` Postgres password externalization**: Security hygiene note recorded outside UI remediation scope.

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| QUAL-01 | Phase 9 | Complete |
| QUAL-02 | Phase 9 | Complete |
| DATA-01 | Phase 9 | Complete |
| ASSET-01 | Phase 9 | Complete |
| MOB-03 | Phase 9 | Complete |
| MOB-04 | Phase 9 | Complete |
| MOB-05 | Phase 9 | Complete |
| MOB-06 | Phase 9 | Complete |
| MOB-07 | Phase 9 | Complete |
| A11Y-01 | Phase 10 | Complete |
| A11Y-02 | Phase 10 | Complete |
| A11Y-03 | Phase 10 | Complete |
| A11Y-04 | Phase 10 | Complete |
| A11Y-05 | Phase 10 | Complete |
| DSGN-01 | Phase 11 | Complete |
| DSGN-02 | Phase 11 | Complete |
| DSGN-03 | Phase 11 | Complete |
| DSGN-04 | Phase 11 | Complete |
| DSGN-05 | Phase 11 | Complete |
| DSGN-06 | Phase 11 | Complete |

---
*Last updated: 2026-12-29 after initializing Milestone v7.0*
