# Phase 10: WCAG AA Contrast, UI States & Full Accessibility - Context

**Gathered:** 2026-12-29
**Status:** Ready for planning
**Mode:** Autonomous recommended defaults (`/goal` directive)

<domain>
## Phase Boundary

Bring `/`, `/agenda`, and `/admin` to WCAG AA contrast (`contrast-check.py` verified), complete empty/loading/error/submitting states, base CSS interaction affordances (`cursor: pointer`, `:focus-visible`), reduced-motion support with visible pause/play controls on auto-moving content > 5 seconds, full keyboard/ARIA support in `CmsDashboard` (including accessible confirmation modals and employee combobox), and clean document/heading semantics.
</domain>

<decisions>
## Implementation Decisions (Recommended Defaults)

- **D-01 (Contrast):** Upgrade all failing `500`/`400` shades to `700`/`600` variants verified `>= 4.5:1` with `contrast-check.py`; darken Tailwind `outline` token to `#525e63`.
- **D-02 (UI States):** Add explicit empty/loading/error UI to `MeetingList`, `HourlyWeather`, `PrayerTimes`, `App.tsx` error screen (retry + 30s auto-retry message), and separate `agendaError`/`cutiError` states + mutation disable flags in `CmsDashboard`.
- **D-03 (Motion & Affordances):** Add base-layer `cursor: pointer`/`not-allowed`, `:focus-visible` `2px solid #00677f` outline, `@media (prefers-reduced-motion: reduce)` CSS + `matchMedia` checks, and visible pause/play buttons on `AnnouncementTicker`, `MeetingList`, and `AgendaDashboard`.
- **D-04 (CMS Dialogs & Combobox):** Extract a reusable accessible `ConfirmModal` component (`role="dialog"`, `aria-modal="true"`, `Escape`, focus trap, focus return) and use it for Archive Cuti, Restore Cuti, and Delete Agenda (removing `window.confirm`). Convert employee autocomplete to a keyboard-navigable ARIA combobox (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`, `onMouseDown` selection).
- **D-05 (Semantics):** Dynamic `document.title` per route, sequential `h1` -> `h2` -> `h3` headings on all routes and loading/error screens, `aria-hidden="true"` on cloned scroll cards in `MeetingList`, `aria-pressed` on week toggle buttons, `role="status"`/`role="alert"` on toast with close button, and clean `act()` wrapping in `ResponsiveLayout.test.tsx`.
</decisions>
