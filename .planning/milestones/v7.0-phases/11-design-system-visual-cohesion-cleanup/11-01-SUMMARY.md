# Phase 11 Summary: Design System, Visual Cohesion, Performance & Cleanup

- **Phase:** 11-design-system-visual-cohesion-cleanup
- **Plan:** 01
- **Completed:** 2026-12-29
- **Requirements Completed:** DSGN-01, DSGN-02, DSGN-03, DSGN-04, DSGN-05, DSGN-06

## Accomplishments

1. **`DESIGN.md` published (DSGN-01):** Documented the Sky Blue MD3 palette, single `Manrope` typography, radius scale, elevation/glass caps (`<= 1` blur layer per TV screen), declared liveliness dials (TV: `2/2/1`, CMS: `1/2/1`), and one-line reasons for major design decisions (R-31).
2. **Light Sky Blue `/admin` login (DSGN-02):** Replaced dark `#081e27` backdrop and dual animated blurred orbs with a clean light white card over the Sky Blue gradient, crisp Logo Setneg contrast, and `onError` fallback text.
3. **Icons & typography unification (DSGN-03):** Replaced all remaining `Material Symbols Outlined` usage in `App.tsx`, `MeetingList.tsx`, and `PrayerTimes.tsx` with `lucide-react`; removed `Material Symbols`, `Inter`, and `Space Grotesk` font links from `public/index.html`; aligned `tailwind.config.js` to `Manrope` only; bumped tiny TV labels and calmed wide tracking.
4. **Glass/shadow/motion caps & truthful status (DSGN-04):** Kept `backdrop-blur-md` only on `Header` (and `backdrop-blur-sm` only on the modal overlay when open), moved cards to solid tonal `bg-white/95` / `bg-white` surfaces, removed unused `float`/`slowpan` keyframes, confirmed zero endless decorative loops (`animate-bounce`, `animate-pulse`, `animate-ping`, `animate-float`), and confirmed `AnnouncementTicker` shows real connection/alert states.
5. **Dynamic defaults, Bahasa Indonesia copy & media (DSGN-05):** Replaced hardcoded `"Juli 2026"` with dynamic `Asia/Jakarta` month/year in `CmsDashboard.tsx` and `backend/src/routes/agenda.ts`; localized ticker and CMS copy (`Direktorat PPKASN`, `Portal Admin PPKASN`, `Masuk sebagai`, `Keluar`, `Daftar Cuti Pegawai & Cuaca`, `Terhubung`, `Gangguan Koneksi`, `PERINGATAN GEMPA`); updated outdated `"Teks Hari"` guidance; added CMS link to `/`; added explicit `width`/`height` + `onError` fallback on Logo Setneg; removed `loading="lazy"` on hero `VideoEmbed` `<iframe>` with descriptive `title`.
6. **Dead code removal (DSGN-06):** Deleted `OfficeStatus.tsx` (fabricated `64%` metrics), `KpiCards.tsx`, `FeaturedAnnouncement.tsx`, `FloatingPill.tsx`, `CanvaEmbed.tsx`, `Clock.tsx`, and 5 unused stub hooks, plus stale Jest mocks in `ResponsiveLayout.test.tsx`.

## Verification

- Static hygiene scan: 0 occurrences of `material-symbols`, `Space Grotesk`, `Inter`, `animate-bounce`, `animate-pulse`, `animate-ping`, `animate-float`, `animate-slowpan`, `Juli 2026` in runtime code, legacy English strings, or em dashes. Only 2 `backdrop-blur` declarations remain (`Header` and modal overlay).
- `frontend-display`: `CI=true npm test -- --watchAll=false` passed (9/9 suites, 32/32 tests).
- `frontend-display`: `CI=true npm run build` succeeded cleanly (CSS bundle shrank by `-896 B` gzipped).
