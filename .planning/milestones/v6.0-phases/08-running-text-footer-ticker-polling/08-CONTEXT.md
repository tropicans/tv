# Phase 8: Running Text Footer & Ticker Polling - Context

**Gathered:** 2026-08-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Implementasi custom hook `useTickerData` dengan automatic polling interval 60s untuk mengambil data ticker dari `/api/display/ticker`, serta integrasi menyeluruh ke komponen `AnnouncementTicker` dan pengujian unit test (100% test coverage untuk ticker).
</domain>

<decisions>
## Implementation Decisions

### Hook Interface & Error Handling
- **D-01:** Hook `useTickerData` mengembalikan signature `{ tickerData, loading, error, refetch }`.
- **D-02:** Penanganan kegagalan polling (error 500 / network disconnect): Hook mempertahankan data terakhir yang sukses diambil (stale data fallback) agar running text footer tidak terputus/kosong saat terjadi gangguan koneksi sementara. Error dicatat dan polling akan mencoba kembali secara otomatis pada interval 60 detik berikutnya.

### Polling Lifecycle & Loading Behavior
- **D-03:** Polling berjalan secara kontinu setiap 60 detik (`setInterval` 60.000 ms) tanpa dijeda saat tab di background (dioptimalkan untuk kiosk layar TV 24/7).
- **D-04:** State `loading` hanya diset `true` pada saat initial mount/fetch pertama. Refetch otomatis di background setiap 60s tidak mengubah `loading` kembali ke `true`, mencegah efek flickering pada UI ticker.

### Testing & Mocking Strategy
- **D-05:** Pengujian timer 60s pada `useTickerData.test.ts` menggunakan `jest.useFakeTimers()` dan `jest.advanceTimersByTime(60000)` secara deterministik.
- **D-06:** Unit test terpisah dibuat untuk hook (`frontend-display/src/hooks/useTickerData.test.ts`) dan file test UI komponen `AnnouncementTicker.test.tsx` diperbarui untuk menguji pengonsumsian hook.

### the agent's Discretion
- Penataan animasi marquee CSS dan styling badge kategori mengikuti komponen `AnnouncementTicker.tsx` yang sudah ada.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & Roadmap
- `.planning/ROADMAP.md` § Phase 8 — [Phase goal, scope, requirements, and success criteria]
- `.planning/REQUIREMENTS.md` § TICK-01..03 — [Detailed requirement specifications for ticker polling]

### Existing Code References
- `frontend-display/src/api.ts` § `fetchTickerData` — [API fetch helper to /api/display/ticker]
- `frontend-display/src/components/AnnouncementTicker.tsx` — [UI component consuming useTickerData]

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend-display/src/api.ts` `fetchTickerData()`: Sudah tersedia dan mengambil data dari GET `/api/display/ticker`.
- `frontend-display/src/components/AnnouncementTicker.tsx`: Komponen UI sudah disiapkan untuk mengimpor dan mengonsumsi `useTickerData`.

### Established Patterns
- Menggunakan standard React hooks (`useState`, `useEffect`, `useCallback`) tanpa pustaka state external tambahan.
- CRA with TypeScript & Jest + React Testing Library untuk testing frontend.

### Integration Points
- `useTickerData` dipanggil langsung di dalam `AnnouncementTicker.tsx`.
- backend API endpoint `/api/display/ticker` melayani data ticker dengan caching backend 5 menit.

</code_context>

<specifics>
## Specific Ideas

- Gunakan `useCallback` untuk fungsi fetch pada hook agar stable dan dapat digunakan pada `refetch()`.
- Pastikan pembatalan/cleanup timer (`clearInterval`) di-handle dengan baik pada unmount hook.

</specifics>

<deferred>
## Deferred Ideas

- **TICK-04**: WebSockets / Server-Sent Events (SSE) push notification untuk pengumuman darurat instant (misal Gempa > 6.0 SR) — Deferred to future milestone.

</deferred>

---

*Phase: 8-Running Text Footer & Ticker Polling*
*Context gathered: 2026-08-03*
