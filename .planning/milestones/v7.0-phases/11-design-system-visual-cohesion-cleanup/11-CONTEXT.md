# Phase 11: Design System, Visual Cohesion, Performance & Cleanup - Context

**Gathered:** 2026-12-29
**Status:** Ready for planning
**Mode:** Autonomous recommended defaults (`/goal` directive)

<domain>
## Phase Boundary

Publish `DESIGN.md` as the single source of truth, unify `/admin` login to the light Sky Blue identity, standardize icons to `lucide-react` and typography to `Manrope`, enforce glass/shadow/radius/motion caps, localize remaining copy to Bahasa Indonesia with dynamic Jakarta `cutiMonth`, fix media attributes and hero iframe loading, and remove dead/fabricated prototype remnants.
</domain>

<decisions>
## Implementation Decisions (Recommended Defaults)

- **D-01 (DESIGN.md & Dials):** Create root `DESIGN.md` with TV Display dials `ENERGY 2 / RHYTHM 2 / MOTION 1` and CMS Admin dials `ENERGY 1 / RHYTHM 2 / MOTION 1`, documenting palette, Manrope-only type scale, radius scale, blur cap (`<= 2` layers), and R-31 one-line justifications.
- **D-02 (Unified Light Login):** Restyle `/admin` login screen to the same light Sky Blue aesthetic as the dashboard (`#f6fafe` / `#8EC5E8` / `#00677f`), removing dark `#081e27` and dual animated blurred orbs.
- **D-03 (Icons & Fonts):** Replace remaining `Material Symbols Outlined` with `lucide-react` (`AlertCircle`, `CalendarDays`, `MapPin`, `Video`, `Users`, `SunMoon`) and remove `Material Symbols`, `Inter`, and `Space Grotesk` links from `index.html`.
- **D-04 (Glass/Shadow/Motion Caps):** Keep `backdrop-blur-md` only on `Header` (<= 1 layer per TV screen; 0 on CMS cards/modals). Prefer crisp tonal `bg-white/95` / `bg-white` surfaces and light shadows (`shadow-sm`/`shadow-md`). Remove unused `float`/`slowpan` keyframes.
- **D-05 (Copy, Dynamic Defaults & Media):** Localize ticker status (`Terhubung`, `Gangguan Koneksi`, `PERINGATAN GEMPA`) and CMS strings (`Direktorat PPKASN`, `Portal Admin PPKASN`, `Masuk sebagai`, `Keluar`, `Daftar Cuti Pegawai & Cuaca`), update guidance text, add CMS link to `/`, derive `cutiMonth` dynamically in Asia/Jakarta in both frontend and backend, add `width`/`height` + `onError` logo fallback, and remove `loading="lazy"` on hero `VideoEmbed` with descriptive `title`.
- **D-06 (Dead Code Removal):** Delete `OfficeStatus.tsx` (fabricated `64%`), `KpiCards.tsx`, `FeaturedAnnouncement.tsx`, `FloatingPill.tsx`, `CanvaEmbed.tsx`, `Clock.tsx`, and the 5 unused stub hooks (`useBMKG`, `useCompanyAnnouncements`, `useFinance`, `useNews`, `useTraffic`) along with dead Jest mocks in `ResponsiveLayout.test.tsx`.
</decisions>
