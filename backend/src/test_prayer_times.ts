import assert from "node:assert/strict";
import { getPrayerTimesForToday } from "./utils/prayerTimes";

const RealDate = Date;

function withMockedDate(isoString: string, fn: () => void) {
  const fixedMs = new RealDate(isoString).getTime();
  class MockDate extends RealDate {
    constructor(value?: string | number | Date) {
      if (value === undefined) {
        super(fixedMs);
      } else {
        super(value);
      }
    }
    static now() {
      return fixedMs;
    }
  }
  (global as any).Date = MockDate;
  try {
    fn();
  } finally {
    (global as any).Date = RealDate;
  }
}

// 1. Midday WIB on Wednesday, 30 Dec 2026 -> Kemenag RI Jakarta Selatan
withMockedDate("2026-12-30T04:00:00.000Z", () => {
  const result = getPrayerTimesForToday();
  assert.equal(result.subuh, "04:17", `Expected Subuh 04:17 (Kemenag RI), got ${result.subuh}`);
  assert.equal(result.dzuhur, "11:57", `Expected Dzuhur 11:57 (Kemenag RI), got ${result.dzuhur}`);
  assert.equal(result.ashar, "15:24", `Expected Ashar 15:24 (Kemenag RI), got ${result.ashar}`);
  assert.equal(result.maghrib, "18:12", `Expected Maghrib 18:12 (Kemenag RI), got ${result.maghrib}`);
  assert.equal(result.isya, "19:28", `Expected Isya 19:28 (Kemenag RI), got ${result.isya}`);
});

// 2. Early morning WIB (02:00 WIB on 30 Dec 2026 = 29 Dec 2026 19:00 UTC)
// Inside a UTC container, local Date methods would return 29 Dec instead of 30 Dec!
withMockedDate("2026-12-29T19:00:00.000Z", () => {
  const result = getPrayerTimesForToday();
  assert.equal(result.subuh, "04:17", `Expected Subuh 04:17 for 30 Dec 2026 (02:00 WIB), got ${result.subuh}`);
  assert.equal(result.dzuhur, "11:57", `Expected Dzuhur 11:57 for 30 Dec 2026 (02:00 WIB), got ${result.dzuhur}`);
  assert.equal(result.isya, "19:28", `Expected Isya 19:28 for 30 Dec 2026 (02:00 WIB), got ${result.isya}`);
});

console.log("PASS: prayerTimes matches Kemenag RI 30 Dec 2026 including UTC->WIB midnight boundary");
