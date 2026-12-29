import React, { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useDisplayData } from "./hooks/useDisplayData";
import Header from "./components/Header";
import VideoEmbed from "./components/VideoEmbed";
import { HourlyWeather } from "./components/HourlyWeather";
import PrayerTimes from "./components/PrayerTimes";
import MeetingList from "./components/MeetingList";
import { AnnouncementTicker } from "./components/AnnouncementTicker";
import { AgendaDashboard } from "./components/AgendaDashboard";
import { CmsDashboard } from "./components/CmsDashboard";

// Default dashboard layout split out to respect React Rules of Hooks
function AppContent() {
  const { data, error, refetch } = useDisplayData();

  if (error) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center font-body p-4">
        <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/20 z-[-1]"></div>
        <div
          role="alert"
          className="text-center bg-white/95 p-8 rounded-2xl border border-slate-200 shadow-lg max-w-md w-full"
        >
          <AlertCircle aria-hidden="true" className="text-error w-14 h-14 mx-auto mb-4" />
          <h1 className="text-on-background text-xl font-bold font-headline">
            Gagal memuat data dashboard
          </h1>
          <p className="text-on-surface-variant mt-2 text-sm">{error}</p>
          <p className="text-slate-600 mt-1 text-xs">
            Sistem akan mencoba ulang otomatis setiap 30 detik.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-6 px-6 py-2.5 min-h-[44px] bg-primary hover:bg-primary/90 text-white rounded-xl font-headline font-bold text-sm transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center font-body p-4">
        <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/20 z-[-1]"></div>
        <div
          role="status"
          className="text-center bg-white/95 p-8 rounded-2xl border border-slate-200 shadow-lg"
        >
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h1 className="text-on-surface-variant font-bold text-base font-headline">
            Memuat dashboard...
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background font-body text-on-background min-h-screen flex flex-col md:h-screen md:overflow-hidden w-full selection:bg-transparent">
      {/* Global Background Gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/20 z-[-1]"></div>

      {/* Navigation Shell (TopAppBar) */}
      <Header />

      {/* Main Content Canvas (Full Width) */}
      <main className="flex-1 md:min-h-0 px-4 sm:px-6 md:px-10 lg:px-12 py-5 md:py-5 flex flex-col gap-5 md:grid md:grid-cols-12 md:grid-rows-6 md:gap-6 md:overflow-hidden">
        
        {/* Main Content Video/Hero Card */}
        <VideoEmbed />

        {/* Agenda Widget */}
        <MeetingList meetings={data?.meetings || []} />

        {/* Weather Widget */}
        <HourlyWeather />

        {/* Prayer Times Widget */}
        <PrayerTimes prayerTime={data?.prayerTime} />
      </main>

      {/* Footer / Marquee Shell */}
      <AnnouncementTicker />
    </div>
  );
}

// Router shell
function App() {
  const path = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);
  const view = searchParams.get("view");

  const isAgenda = path === "/agenda" || view === "agenda";
  const isAdmin = path === "/admin" || path === "/cms" || view === "admin" || view === "cms";

  useEffect(() => {
    if (isAgenda) {
      document.title = "Agenda Mingguan - PPKASN Kemensetneg";
    } else if (isAdmin) {
      document.title = "CMS Admin - PPKASN Kemensetneg";
    } else {
      document.title = "Dashboard TV - PPKASN Kemensetneg";
    }
  }, [isAgenda, isAdmin]);

  // Route to the TV Agenda view
  if (isAgenda) {
    return (
      <MotionConfig reducedMotion="user">
        <AgendaDashboard />
      </MotionConfig>
    );
  }

  // Route to the CMS Admin panel
  if (isAdmin) {
    return (
      <MotionConfig reducedMotion="user">
        <CmsDashboard />
      </MotionConfig>
    );
  }

  // Default display dashboard
  return (
    <MotionConfig reducedMotion="user">
      <AppContent />
    </MotionConfig>
  );
}

export default App;
