---
phase: 11-design-system-visual-cohesion-cleanup
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - DESIGN.md
  - backend/src/routes/agenda.ts
  - frontend-display/public/index.html
  - frontend-display/tailwind.config.js
  - frontend-display/src/index.css
  - frontend-display/src/App.tsx
  - frontend-display/src/components/Header.tsx
  - frontend-display/src/components/VideoEmbed.tsx
  - frontend-display/src/components/MeetingList.tsx
  - frontend-display/src/components/HourlyWeather.tsx
  - frontend-display/src/components/PrayerTimes.tsx
  - frontend-display/src/components/AnnouncementTicker.tsx
  - frontend-display/src/components/AgendaDashboard.tsx
  - frontend-display/src/components/CmsDashboard.tsx
  - frontend-display/src/components/AnnouncementTicker.test.tsx
  - frontend-display/src/components/ResponsiveLayout.test.tsx
autonomous: true
requirements: [DSGN-01, DSGN-02, DSGN-03, DSGN-04, DSGN-05, DSGN-06]
---

# Phase 11 Plan 01: Design System, Visual Cohesion, Performance & Cleanup

## Tasks

1. **DSGN-01 (`DESIGN.md`)**: Write root `DESIGN.md` capturing brand identity, Sky Blue MD3 palette, Manrope-only typography, radius scale, elevation/glass caps, declared dials, and one-line decision justifications (R-31).
2. **DSGN-02, DSGN-03, DSGN-04, DSGN-05**:
   - Unify fonts (`Manrope` only) and icons (`lucide-react` only) across `index.html`, `tailwind.config.js`, `index.css`, `App.tsx`, `Header.tsx`, `MeetingList.tsx`, and `PrayerTimes.tsx`.
   - Restyle `/admin` login to light Sky Blue identity (removing `#081e27` and dual animated blurred orbs) with crisp Logo Setneg contrast and `onError` fallback.
   - Enforce glassmorphism dose cap (`backdrop-blur-md` only on `Header`) and replace heavy card shadows with clean tonal `bg-white/95` / `bg-white` surfaces.
   - Update `cutiMonth` default dynamically in Asia/Jakarta in `CmsDashboard.tsx` and `backend/src/routes/agenda.ts`.
   - Standardize Bahasa Indonesia copy in `AnnouncementTicker.tsx` and `CmsDashboard.tsx`, update outdated `"Teks Hari"` guidance, and add CMS link back to `/`.
   - Add `width`/`height` + `onError` fallback on all `<img>` and remove `loading="lazy"` + add descriptive `title` on `VideoEmbed` `<iframe>`.
3. **DSGN-06 (Dead code cleanup)**: Delete `OfficeStatus.tsx`, `KpiCards.tsx`, `FeaturedAnnouncement.tsx`, `FloatingPill.tsx`, `CanvaEmbed.tsx`, `Clock.tsx`, and 5 unused stub hooks; remove stale mocks from `ResponsiveLayout.test.tsx`.
4. **Tests & Verification**: Update `AnnouncementTicker.test.tsx` for Indonesian status labels, run `CI=true npm test -- --watchAll=false` and `CI=true npm run build`. Write `11-01-SUMMARY.md` and `11-VERIFICATION.md`.
