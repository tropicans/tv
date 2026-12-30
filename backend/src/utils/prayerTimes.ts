import PrayTimes from "praytimes";

// Initialize from MWL baseline (midnight: "Standard"), then configure Kemenag RI standard
// (Subuh 20°, Isya 18°, Ashar Syafi'i / "Standard", Maghrib sunset, ihtiyat +2 menit)
const prayTimes = new PrayTimes("MWL");
prayTimes.adjust({
  fajr: 20,
  isha: 18,
  asr: "Standard",
  maghrib: "0 min",
});
prayTimes.tune({
  fajr: 2,
  dhuhr: 2,
  asr: 2,
  maghrib: 2,
  isha: 2,
});

// Koordinat Cilandak Barat, Jakarta Selatan
const LOCATION = {
  latitude: -6.3,
  longitude: 106.8,
  timezone: 7, // WIB
};

const jakartaDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function getJakartaDateTriple(date: Date): [number, number, number] {
  const parts = jakartaDateFormatter.formatToParts(date);
  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  return [year, month, day];
}

export function getPrayerTimesForToday(): {
  subuh: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
  city: string;
} {
  const jakartaDate = getJakartaDateTriple(new Date());
  const times = prayTimes.getTimes(
    jakartaDate,
    [LOCATION.latitude, LOCATION.longitude],
    LOCATION.timezone,
    0
  );

  // Format: HH:MM (24 jam)
  const formatTime = (time: string): string => {
    const parts = time.split(":");
    const h = parts[0] ? parts[0].padStart(2, "0") : "00";
    const m = parts[1] ? parts[1].padStart(2, "0") : "00";
    return `${h}:${m}`;
  };

  return {
    subuh: formatTime(times.fajr),
    dzuhur: formatTime(times.dhuhr),
    ashar: formatTime(times.asr),
    maghrib: formatTime(times.maghrib),
    isya: formatTime(times.isha),
    city: "Cilandak Barat, Jakarta Selatan",
  };
}