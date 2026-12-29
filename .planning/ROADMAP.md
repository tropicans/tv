# Roadmap: PPKASN Corporate TV Display

## Milestones

- ✅ **v3.0 CMS Single Source of Truth** - Phases 1-2 (shipped 2026-07-02)
- ✅ **v4.0 Mobile Responsiveness** - Phases 3-5 (shipped 2026-07-02)
- ✅ **v5.0 Cuti Archiving** - Phases 6-7 (shipped 2026-07-07)
- ✅ **v6.0 Running Text Footer & Ticker Polling** - Phase 8 (shipped 2026-08-03)
- 📋 **v7.0 UI Audit Remediation & Design System Hardening** - Phases 9-11 (planned)

## Phases

<details>
<summary>✅ v3.0 CMS Single Source of Truth (Phases 1-2) - SHIPPED 2026-07-02</summary>

- [x] Phase 1: Disable Scraper (Backend) (1/1 plans) - completed 2026-07-02
- [x] Phase 2: CMS UI Refactor (Frontend) (1/1 plans) - completed 2026-07-02

</details>

<details>
<summary>✅ v4.0 Mobile Responsiveness (Phases 3-5) - SHIPPED 2026-07-02</summary>

- [x] Phase 3: Agenda Display Responsiveness (3/3 plans) - completed 2026-07-02
- [x] Phase 4: CMS Admin Sidebar Drawer (1/1 plans) - completed 2026-07-02
- [x] Phase 5: CMS Admin Tables & Forms (1/1 plans) - completed 2026-07-02

</details>

<details>
<summary>✅ v5.0 Cuti Archiving (Phases 6-7) - SHIPPED 2026-07-07</summary>

- [x] Phase 6: Backend API & Database for Cuti Archiving (1/1 plans) - completed 2026-07-07
- [x] Phase 7: CMS Admin UI for Cuti Archiving (1/1 plans) - completed 2026-07-07

</details>

<details>
<summary>✅ v6.0 Running Text Footer & Ticker Polling (Phase 8) - SHIPPED 2026-08-03</summary>

- [x] Phase 8: Running Text Footer & Ticker Polling (1/1 plans) - completed 2026-08-03

</details>

### 📋 v7.0 UI Audit Remediation & Design System Hardening

**Milestone Goal:** Remediate all 37 `antislop-ui` code audit findings and live Chrome visual audit issues across `/`, `/agenda`, `/admin`, public assets, and backend ticker fallback integrity across Phases 9 to 11 without regressing v6.0 behavior.

- [ ] **Phase 9: Blockers, Mobile Layout & Data Integrity** - Clear build/Tailwind blockers, remove fabricated ticker fallbacks, fix PWA icon assets and theme color, and eliminate overlap, clipping, and trapped scrolling across desktop and `390x844` mobile viewports.
- [ ] **Phase 10: WCAG AA Contrast, UI States & Full Accessibility** - Achieve WCAG AA contrast across all routes, provide complete empty/loading/error/submitting states, add cursor/focus/reduced-motion/pause controls, and satisfy ARIA, keyboard, dialog, combobox, and heading semantics.
- [ ] **Phase 11: Design System, Visual Cohesion, Performance & Cleanup** - Author `DESIGN.md`, unify `/admin` login under the light Sky Blue MD3 identity, trim icon/font/glass/animation noise, align dynamic Jakarta defaults and Bahasa Indonesia copy, add explicit media dimensions, and delete dead prototype components.

## Phase Details

### Phase 9: Blockers, Mobile Layout & Data Integrity
**Goal**: Production builds pass cleanly without silent Tailwind failures, upstream ticker failures emit honest empty strings instead of fabricated values, public PWA assets match declared sizes and theme color, and every public and admin route renders cleanly on desktop TV and `390x844` mobile viewports with zero clipping, overlap, or trapped scrolling.
**Depends on**: Phase 8
**Requirements**: QUAL-01, QUAL-02, DATA-01, ASSET-01, MOB-03, MOB-04, MOB-05, MOB-06, MOB-07
**Success Criteria** (what must be TRUE):
  1. Running `CI=true npm run build` in `frontend-display/` succeeds with zero ESLint warnings across `CmsDashboard.tsx` and `MeetingList.tsx`, every loading spinner renders visibly without `border-3`, and zero non-existent Tailwind color classes (`text-cyan-850`, `text-slate-450`, `text-slate-650`, `text-slate-655`, `text-slate-850`) remain.
  2. When upstream market or weather feeds fail, `backend/src/services/ticker.ts` returns empty strings instead of fabricated values (`Rp 18.000`, `IHSG 7.200`, `Emas Antam Rp 2.610.000/gr`, or fake BMKG weather text), and `"PANTUAN LALIN"` is corrected to `"PANTAUAN LALIN"`.
  3. `frontend-display/public/logo192.png` and `logo512.png` are true `192x192` and `512x512` PNG files resized cleanly from `Logo-Bangga-Melayani-Bangsa.png`, and `manifest.json` `theme_color` matches `index.html` (`#296483`).
  4. Mobile vertical scrolling works natively on `/` and `/agenda` (no global `body { overflow: hidden }` trap), `Header` never overlaps `<main>` content on `1440x900`, `1280x720`, or `390x844`, `AnnouncementTicker` remains legible on `390x844` without crushing marquee text to `0px`, clipping logos, or pushing status off-screen, and `HourlyWeather` renders cleanly without clipping in `/agenda` `col-span-3` or overflowing `/` desktop vertically.
  5. Interactive touch targets (`Minggu Ini`/`Minggu Depan`, `Cuti Aktif`/`Cuti Terarsip`) meet `>= 44x44px`, active week button hover contrast (`hover:bg-slate-100/50`) is fixed, the mobile CMS drawer uses `w-[min(20rem,85vw)]`, the `/admin` login card has horizontal margin on `390px` viewports, `PrayerTimes` avoids a lonely `ISYA` wrap on mobile, and `AgendaDashboard` column header dates align evenly across all 5 weekdays.
**Plans**: TBD
**UI hint**: yes

### Phase 10: WCAG AA Contrast, UI States & Full Accessibility
**Goal**: Every route (`/`, `/agenda`, `/admin`) passes WCAG AA color contrast, displays complete empty/loading/error/submitting states across all widgets and CMS actions, honors reduced-motion and pauseable auto-moving content, and delivers full keyboard, screen-reader, modal, combobox, and heading/landmark semantics.
**Depends on**: Phase 9
**Requirements**: A11Y-01, A11Y-02, A11Y-03, A11Y-04, A11Y-05
**Success Criteria** (what must be TRUE):
  1. Every text, badge, icon, and button color pairing across `/`, `/agenda`, and `/admin` meets WCAG AA (`4.5:1` normal text, `3.0:1` large text and non-text UI boundaries) verified with `contrast-check.py`, and `opacity-25`/`opacity-40` are removed from empty states.
  2. Users observe complete empty, loading, and error states across `MeetingList`, `HourlyWeather`, `PrayerTimes`, `/` (including a retry button and auto-retry note), and `CmsDashboard` (separate error states never disguised as empty lists), and CMS submit/action buttons enter disabled/loading states to prevent double submission.
  3. Global base CSS sets `cursor: pointer` on enabled controls (`cursor: not-allowed` on disabled), high-contrast `:focus-visible` indicators (replacing bare `focus:outline-none`), and `@media (prefers-reduced-motion: reduce)` rules, while auto-moving content longer than 5 seconds (`AnnouncementTicker`, `MeetingList`, `AgendaDashboard` carousel/cuti scroll) exposes visible pause/play controls.
  4. `CmsDashboard` supports full keyboard and ARIA operation: `htmlFor`/`id` on all 7 inputs, `aria-label` on icon-only buttons (`aria-hidden="true"` on icons), `<button>` backdrop with Escape/focus-return and `aria-expanded`/`aria-controls` on the mobile drawer, accessible `role="dialog"`/`aria-modal="true"`/`aria-labelledby` modals with Escape and focus trap/return for Archive/Restore/Delete-Agenda (replacing `window.confirm`), a keyboard-navigable ARIA combobox for employee autocomplete, and a `role="status"` toast with a close button and no floating animation.
  5. Each route updates `document.title` dynamically and preserves sequential heading order (`h1` -> `h2` -> `h3`) including loading and error screens, duplicated marquee meeting cards carry `aria-hidden="true"`, week selector buttons expose `aria-pressed`, and `ResponsiveLayout.test.tsx` passes with zero `act()` warnings.
**Plans**: TBD
**UI hint**: yes

### Phase 11: Design System, Visual Cohesion, Performance & Cleanup
**Goal**: The system is unified and documented under the light Sky Blue MD3 design language with disciplined icons, typography, glass/elevation caps, accurate live status badges, dynamic Jakarta defaults, consistent Bahasa Indonesia copy, explicit media dimensions, and zero dead prototype code carrying fabricated metrics.
**Depends on**: Phase 10
**Requirements**: DSGN-01, DSGN-02, DSGN-03, DSGN-04, DSGN-05, DSGN-06
**Success Criteria** (what must be TRUE):
  1. Root `DESIGN.md` exists and documents identity, Sky Blue MD3 palette, Manrope typography, radius scale, elevation/glass dose caps, declared dials (TV: `ENERGY 2 / RHYTHM 2 / MOTION 1`, CMS: `ENERGY 1 / RHYTHM 2 / MOTION 1`), and one-line reasons for major design decisions (R-31).
  2. The `/admin` login screen matches the light Sky Blue design identity (dark `#081e27` background and dual blurred animated orbs removed) with crisp Logo Setneg contrast.
  3. Active UI loads only `Manrope` typography and `lucide-react` icons (removing `Inter`, `Space Grotesk`, and `Material Symbols Outlined` links) with TV-legible font minimums and calm letter spacing, caps `backdrop-blur` at `<= 2` accent layers per screen with restrained shadows and tight border radii, eliminates `MeetingList` `scale-[1.02]` edge clipping, removes endless decorative loops (`animate-bounce`, `animate-pulse`, `animate-ping`, `animate-float`), and shows accurate live vs fetch-error ticker status badges.
  4. `cutiMonth` defaults in `CmsDashboard.tsx` and `backend/src/routes/agenda.ts` derive dynamically from the current Jakarta month/year (no hardcoded `"Juli 2026"`), user-facing copy is consistently Bahasa Indonesia (removing legacy English/outdated/truncated strings including `"Ether Director Dashboard"`, `"Security Gateway"`, `"ALERT ACTIVE"`, and `"Teks Hari"` notes) with CMS linking back to `/`, every `<img>` and `<iframe>` specifies `width`/`height` (with `onError` logo fallback), and hero `VideoEmbed` removes `loading="lazy"` with a descriptive `title`.
  5. Dead prototype components with fabricated metrics (`OfficeStatus.tsx` with `64%`) and unused remnants (`KpiCards`, `FeaturedAnnouncement`, `FloatingPill`, `CanvaEmbed`, `Clock`, 5 stub hooks, unused `weatherCity` prop) are deleted cleanly with builds and tests passing.
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 9 -> 10 -> 11

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Disable Scraper | v3.0 | 1/1 | Complete | 2026-07-02 |
| 2. CMS UI Refactor | v3.0 | 1/1 | Complete | 2026-07-02 |
| 3. Agenda Display Responsiveness | v4.0 | 3/3 | Complete | 2026-07-02 |
| 4. CMS Admin Sidebar Drawer | v4.0 | 1/1 | Complete | 2026-07-02 |
| 5. CMS Admin Tables & Forms | v4.0 | 1/1 | Complete | 2026-07-02 |
| 6. Backend API & DB | v5.0 | 1/1 | Complete | 2026-07-07 |
| 7. CMS Admin UI | v5.0 | 1/1 | Complete | 2026-07-07 |
| 8. Running Text Footer & Ticker Polling | v6.0 | 1/1 | Complete | 2026-08-03 |
| 9. Blockers, Mobile Layout & Data Integrity | v7.0 | 0/TBD | Not started | - |
| 10. WCAG AA Contrast, UI States & Full Accessibility | v7.0 | 0/TBD | Not started | - |
| 11. Design System, Visual Cohesion, Performance & Cleanup | v7.0 | 0/TBD | Not started | - |

---
*Last updated: 2026-12-29 after creating roadmap for Milestone v7.0*
