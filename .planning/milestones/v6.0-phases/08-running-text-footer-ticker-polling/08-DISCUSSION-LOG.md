# Phase 8: Running Text Footer & Ticker Polling - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-03
**Phase:** 8-running-text-footer-ticker-polling
**Areas discussed:** Hook Interface & Error Handling, Polling & Page Visibility Behavior, Testing & Mocking Strategy

---

## Hook Interface & Error Handling

| Option | Description | Selected |
|--------|-------------|----------|
| Keep last successful data on polling failure (stale data fallback) | Retain tickerData on error so ticker continuous display is not interrupted, retry on next 60s tick | ✓ |
| Clear data on error | Reset data and show error message | |
| Expose error state only | Let UI component handle error presentation | |

**User's choice:** Keep last successful data on polling failure (stale data fallback) and retry on next 60s interval without breaking display.
**Notes:** Expose `{ tickerData, loading, error, refetch }` from `useTickerData`.

---

## Polling & Page Visibility Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Run polling continuously every 60s unconditionally | Ideal for dedicated 24/7 TV display kiosks | ✓ |
| Pause polling when document is hidden | Stop timer on document.hidden | |

**User's choice:** Run polling continuously every 60s unconditionally.
**Notes:** Initial loading state set `true` on first fetch only; background polling refetches silently without toggling loading back to `true`.

---

## Testing & Mocking Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Use `jest.useFakeTimers()` and `jest.advanceTimersByTime(60000)` | Test 60s polling behavior deterministically | ✓ |
| Test initial fetch only | Verify timer setup without advancing fake timers | |

**User's choice:** Use `jest.useFakeTimers()` and `jest.advanceTimersByTime(60000)` to test 60s polling behavior deterministically.
**Notes:** Dedicated `useTickerData.test.ts` for hook logic + update `AnnouncementTicker.test.tsx` for UI rendering.

---

## the agent's Discretion

- Marquee styling and badge colors retained from existing `AnnouncementTicker.tsx`.

## Deferred Ideas

- **TICK-04**: SSE / WebSocket push notifications for emergency alerts.
