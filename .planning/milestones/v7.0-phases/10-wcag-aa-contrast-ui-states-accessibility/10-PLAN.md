---
phase: 10-wcag-aa-contrast-ui-states-accessibility
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - frontend-display/tailwind.config.js
  - frontend-display/src/index.css
  - frontend-display/src/App.tsx
  - frontend-display/src/components/ConfirmModal.tsx
  - frontend-display/src/components/AnnouncementTicker.tsx
  - frontend-display/src/components/MeetingList.tsx
  - frontend-display/src/components/HourlyWeather.tsx
  - frontend-display/src/components/PrayerTimes.tsx
  - frontend-display/src/components/AgendaDashboard.tsx
  - frontend-display/src/components/CmsDashboard.tsx
  - frontend-display/src/components/AnnouncementTicker.test.tsx
  - frontend-display/src/components/MeetingList.test.tsx
  - frontend-display/src/components/ResponsiveLayout.test.tsx
  - frontend-display/src/components/CmsDashboardResponsive.test.tsx
  - frontend-display/src/components/CmsDashboardSidebar.test.tsx
autonomous: true
requirements: [A11Y-01, A11Y-02, A11Y-03, A11Y-04, A11Y-05]
---

# Phase 10 Plan 01: WCAG AA Contrast, UI States & Full Accessibility

## Tasks

1. **A11Y-01 & A11Y-03 (Tokens, base CSS affordances & reduced motion)**: Darken `outline` token in `tailwind.config.js` to `#525e63`. Add base-layer `cursor: pointer`/`not-allowed`, `:focus-visible` indicator, and `@media (prefers-reduced-motion: reduce)` rules in `index.css`.
2. **A11Y-04 (Reusable accessible ConfirmModal)**: Create `frontend-display/src/components/ConfirmModal.tsx` with `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape` handling, Tab/Shift+Tab focus trap, and focus return to trigger button.
3. **A11Y-01/02/03/05 (Display routes & widgets)**: Update `App.tsx` (dynamic `document.title`, retry button + `h1` + `role="alert"` on error, `role="status"` + `h1` on loading), `AnnouncementTicker.tsx` (`700` contrast badges, pause/play control, reduced-motion awareness), `MeetingList.tsx` (empty state, `h2`/`h3`, `aria-hidden` on duplicates, pause/play control, reduced-motion awareness, contrast fixes), `HourlyWeather.tsx` (loading/error cards, AA contrast), `PrayerTimes.tsx` (unavailable state, AA contrast), and `AgendaDashboard.tsx` (`h1`/`h2`/`h3`, `aria-pressed`, pause/play control for carousel + cuti scroll, reduced-motion awareness, contrast fixes).
4. **A11Y-01/02/04/05 (CMS Admin full A11y & states)**: Update `CmsDashboard.tsx` with AA contrast colors, separate `agendaError`/`cutiError` states with retry, disabled/loading mutation states, `htmlFor`/`id` bindings, `aria-label` on all icon-only buttons, `<button>` mobile drawer backdrop + `Escape` + `aria-expanded`/`aria-controls` + focus return, `ConfirmModal` for Archive/Restore/Delete-Agenda, keyboard ARIA combobox for employee names, `h1` hierarchy, and `role="status"`/`role="alert"` toast with close button (no `animate-float`).
5. **Tests & Verification**: Update existing unit tests for new pause controls/semantics and add targeted tests for `MeetingList` empty state, `App` retry button, `ConfirmModal` Escape, combobox keyboard navigation, and zero `act()` warnings in `ResponsiveLayout.test.tsx`. Run `CI=true npm test -- --watchAll=false`, `CI=true npm run build`, and `contrast-check.py` verification. Write `10-01-SUMMARY.md` and `10-VERIFICATION.md`.
