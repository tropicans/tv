---
phase: 09-blockers-mobile-layout-data-integrity
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - backend/src/services/ticker.ts
  - backend/src/test_ticker_fallback.ts
  - frontend-display/public/logo192.png
  - frontend-display/public/logo512.png
  - frontend-display/public/manifest.json
  - frontend-display/src/index.css
  - frontend-display/src/App.tsx
  - frontend-display/src/components/Header.tsx
  - frontend-display/src/components/AnnouncementTicker.tsx
  - frontend-display/src/components/HourlyWeather.tsx
  - frontend-display/src/components/PrayerTimes.tsx
  - frontend-display/src/components/AgendaDashboard.tsx
  - frontend-display/src/components/MeetingList.tsx
  - frontend-display/src/components/CmsDashboard.tsx
  - frontend-display/src/components/CmsDashboardResponsive.test.tsx
  - frontend-display/src/components/ResponsiveLayout.test.tsx
autonomous: true
requirements: [QUAL-01, QUAL-02, DATA-01, ASSET-01, MOB-03, MOB-04, MOB-05, MOB-06, MOB-07]
---

# Phase 9 Plan 01: Blockers, Mobile Layout & Data Integrity

## Tasks

1. **DATA-01 (Backend ticker integrity & typo fix)**: Remove fabricated market fallback values and fake BMKG weather fallback in `backend/src/services/ticker.ts`; return `""` when upstream feeds fail; compute Antam gold estimate only when both gold spot and live USD/IDR succeed; fix `"PANTUAN LALIN"` to `"PANTAUAN LALIN"`. Verify with `backend/src/test_ticker_fallback.ts` and `npm run build` in `backend/`.
2. **ASSET-01 (PWA icons & manifest)**: Resize `Logo-Bangga-Melayani-Bangsa.png` into true `192x192` and `512x512` transparent-padded square PNGs (`logo192.png`, `logo512.png`). Sync `manifest.json` `theme_color` to `#296483`.
3. **QUAL-01 & QUAL-02 (ESLint zero-warning build + Tailwind class fixes)**: Fix all 5 ESLint warnings in `CmsDashboard.tsx` (`useCallback` deps, remove unused `handleDeleteCutiItem`, remove redundant `role="complementary"`) and `MeetingList.tsx` (remove unused `formatTime`). Replace `border-3` with `border-[3px]` and replace all non-existent Tailwind classes (`text-cyan-850`, `text-slate-450`, `text-slate-650`, `text-slate-655`, `text-slate-850`).
4. **MOB-03 & MOB-04 (Scrollable mobile + non-overlapping Header/Footer shell)**: Remove `body { overflow: hidden }` from `index.css`; convert `App.tsx`, `AgendaDashboard.tsx`, `Header.tsx`, and `AnnouncementTicker.tsx` into flex-column non-overlapping shells (`min-h-screen flex flex-col md:h-screen md:overflow-hidden`).
5. **MOB-05, MOB-06, MOB-07 (Ticker mobile, Weather compact, tap targets & alignments)**: Make `AnnouncementTicker` two-row on `< md` with full-width marquee; add `compact` variant to `HourlyWeather` for `/agenda` `col-span-3` and loosen vertical padding on `/`; enforce `min-h-[44px]` on week toggle & cuti filter buttons; fix active week hover class conflict; update CMS drawer width to `w-[min(20rem,85vw)]` and login card to `w-full max-w-[450px]` inside padded wrapper; use 5-column mobile grid on `PrayerTimes`; align `AgendaDashboard` day-header dividers.
6. **Tests & Verification**: Update/add targeted unit tests, run `CI=true npm test -- --watchAll=false`, `CI=true npm run build` in `frontend-display/`, and `npm run build` + fallback test in `backend/`. Write `09-01-SUMMARY.md` and `09-VERIFICATION.md`.
