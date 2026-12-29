# Phase 9: Blockers, Mobile Layout & Data Integrity - Context

**Gathered:** 2026-12-29
**Status:** Ready for planning
**Mode:** Autonomous recommended defaults (`/goal` directive)

<domain>
## Phase Boundary

Fix all build blockers, silent non-existent Tailwind classes, fabricated backend ticker fallbacks, PWA icon mismatches, mobile scroll/overlap/clipping defects, and touch-target/alignment issues identified across the `antislop-ui` code audit and live Chrome visual audit (`/` TV Display, `/agenda`, `/admin`).
</domain>

<decisions>
## Implementation Decisions (Recommended Defaults)

### Layout Shell & Header Overlap (MOB-03, MOB-04)
- **D-01:** Remove global `body { overflow: hidden }` from `frontend-display/src/index.css`. Use flex-column shells: `min-h-screen flex flex-col md:h-screen md:overflow-hidden` on `/` and `/agenda`, with `Header` in normal flow (`shrink-0`, no `fixed`), `<main>` as `flex-1 md:min-h-0`, and `AnnouncementTicker` as `shrink-0`. This eliminates header overlap mathematically across every viewport and restores native mobile scrolling.

### AnnouncementTicker Mobile Reflow (MOB-05)
- **D-02:** On `< md` screens, stack `AnnouncementTicker` into two compact rows (top row: `Info Terkini` label + logos + status; bottom row: full-width scrolling marquee), while keeping the single `h-16` horizontal bar on `md+`.

### HourlyWeather Compact Mode (MOB-06)
- **D-03:** Add a `compact?: boolean` prop to `HourlyWeather`. Default mode (`/`) gets balanced vertical padding so `scrollH <= clientH`. Compact mode (`/agenda` `col-span-3`) stacks current temperature on top and a 4-column forecast grid below so all 4 upcoming hours fit inside `272px` (`1280x720`) and `312px` (`1440x900`).

### Backend Ticker Integrity (DATA-01)
- **D-04:** On upstream API failure in `backend/src/services/ticker.ts`, emit `""` (empty string) for failed feeds instead of fabricated numbers (`Rp 18.000`, `7.200`, `Rp 2.610.000/gr`) or fake BMKG weather text. Only compute Antam gold estimate when both gold spot and live USD/IDR rate succeeded. Fix `"PANTUAN LALIN"` typo to `"PANTAUAN LALIN"`.

### PWA Assets (ASSET-01)
- **D-05:** Generate true `192x192` and `512x512` transparent-padded square PNGs for `logo192.png` and `logo512.png` from the existing `Logo-Bangga-Melayani-Bangsa.png`, preserving aspect ratio. Sync `manifest.json` `theme_color` to `#296483` (matching `index.html`).

### Tap Targets, Hover & Alignment (MOB-07)
- **D-06:** Enforce `min-h-[44px]` on `Minggu Ini`/`Minggu Depan` and `Cuti Aktif`/`Cuti Terarsip`. Fix active week button hover class conflict so active state stays high-contrast. Use `w-[min(20rem,85vw)]` for CMS mobile drawer and `w-full max-w-[450px]` with padded wrapper on `/admin` login. Use a 5-column grid on mobile `PrayerTimes` to prevent lonely `ISYA` wrap. Reserve `min-h-[2rem]` on `AgendaDashboard` day-header date labels so dividers align across all 5 columns.
</decisions>

<deferred>
## Deferred Ideas
- Full WCAG AA contrast overhaul, complete empty/loading/error states, focus-visible rings, Escape/focus-trap modals, combobox keyboard nav, pause controls (Phase 10).
- `DESIGN.md`, light `/admin` login restyle, Lucide + Manrope unification, glass/shadow reductions, dynamic `cutiMonth`, dead code removal (Phase 11).
</deferred>
