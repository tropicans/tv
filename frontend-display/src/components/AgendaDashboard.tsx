import React, { useEffect, useState, useRef } from "react";
import { fetchAgendaDisplayData } from "../api";
import Header from "./Header";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { HourlyWeather } from "./HourlyWeather";
import { Calendar, Clock, MapPin, AlertCircle, RefreshCw, Users, Pause, Play } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Event {
  id: string;
  title: string;
  timeText: string;
  location: string;
}

interface GroupedAgenda {
  dateText: string;
  date: string;
  events: Event[];
}

interface Leave {
  id: string;
  employeeName: string;
  dateRange: string;
  monthText: string;
}

interface DisplayData {
  agenda: GroupedAgenda[];
  cuti: Leave[];
  settings: {
    slidesUrl: string | null;
    lastSyncTime: string | null;
    lastSyncStatus: string | null;
  };
}

export const AgendaDashboard: React.FC = () => {
  const [data, setData] = useState<DisplayData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Carousel & Motion States
  const [activeWeek, setActiveWeek] = useState<1 | 2>(1);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const motionPaused = isAutoPaused || prefersReducedMotion;

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const getCutiMonthTitle = (): string => {
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const now = new Date();
    return `${months[now.getMonth()]} ${now.getFullYear()}`;
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const loadData = async () => {
    try {
      const res = await fetchAgendaDisplayData();
      setData(res);
      setError(null);
    } catch (e: any) {
      console.error("Failed to load agenda data:", e);
      setError(e.message || "Gagal memuat data agenda.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto cycle weeks every 15 seconds
  useEffect(() => {
    if (isMobile || motionPaused) return;
    const cycleInterval = setInterval(() => {
      setActiveWeek((prev) => (prev === 1 ? 2 : 1));
    }, 15 * 1000);
    return () => clearInterval(cycleInterval);
  }, [isMobile, motionPaused]);

  // Auto scroll cuti list when content overflows
  const cutiContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMobile || motionPaused) return;
    const container = cutiContainerRef.current;
    if (!container) return;

    let scrollInterval: NodeJS.Timeout;
    let isScrollingDown = true;
    let holdTimer: NodeJS.Timeout;

    const startScroll = () => {
      scrollInterval = setInterval(() => {
        const { scrollHeight, clientHeight } = container;
        
        // If content fits completely, don't scroll
        if (scrollHeight <= clientHeight) return;

        if (isScrollingDown) {
          container.scrollTop += 1;
          // Hit bottom
          if (container.scrollTop + clientHeight >= scrollHeight - 1) {
            clearInterval(scrollInterval);
            isScrollingDown = false;
            // Hold at bottom for 3 seconds before reversing
            holdTimer = setTimeout(() => {
              startScroll();
            }, 3000);
          }
        } else {
          // Scroll up twice as fast
          container.scrollTop -= 2;
          // Hit top
          if (container.scrollTop <= 0) {
            clearInterval(scrollInterval);
            isScrollingDown = true;
            // Hold at top for 3 seconds before scrolling down again
            holdTimer = setTimeout(() => {
              startScroll();
            }, 3000);
          }
        }
      }, 40); // 25 FPS scroll speed
    };

    // Delay scroll start on boot/update by 2 seconds
    const initTimer = setTimeout(startScroll, 2000);

    return () => {
      clearTimeout(initTimer);
      clearInterval(scrollInterval);
      clearTimeout(holdTimer);
    };
  }, [data, isMobile, motionPaused]);



  // Get Monday of the week containing date d
  const getMonday = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(date.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  };

  // Match target date with agenda events
  const getEventsForDate = (targetDate: Date): { dateText: string; events: Event[] } => {
    if (!data || !data.agenda) return { dateText: "", events: [] };

    const matched = data.agenda.find((item) => {
      const itemDate = new Date(item.date);
      return (
        itemDate.getDate() === targetDate.getDate() &&
        itemDate.getMonth() === targetDate.getMonth() &&
        itemDate.getFullYear() === targetDate.getFullYear()
      );
    });

    if (matched) {
      return matched;
    }

    const dayName = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][targetDate.getDay()];
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const formattedDate = `${targetDate.getDate().toString().padStart(2, "0")} ${months[targetDate.getMonth()]} ${targetDate.getFullYear()}`;
    return {
      dateText: `${dayName}, ${formattedDate}`,
      events: []
    };
  };

  if (error) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center font-body p-4">
        <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/20 z-[-1]"></div>
        <div role="alert" className="text-center bg-white/95 p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-lg max-w-md w-full">
          <AlertCircle aria-hidden="true" className="w-16 h-16 text-error mx-auto mb-4" />
          <h1 className="text-on-background text-2xl font-black font-headline tracking-tight uppercase">
            Gagal Memuat Agenda
          </h1>
          <p className="text-on-surface-variant mt-3 text-sm">{error}</p>
          <button 
            type="button"
            onClick={() => { setLoading(true); loadData(); }}
            className="mt-6 px-6 py-2.5 min-h-[44px] bg-primary text-white rounded-xl font-label text-xs font-black tracking-wider uppercase hover:bg-primary/90 transition-colors flex items-center gap-2 mx-auto"
          >
            <RefreshCw aria-hidden="true" size={14} />
            <span>Coba Lagi</span>
          </button>
        </div>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center font-body p-4">
        <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/20 z-[-1]"></div>
        <div role="status" className="text-center bg-white/95 p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-lg">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h1 className="text-on-surface-variant font-label text-xs font-black tracking-widest uppercase">Memuat Agenda TV...</h1>
        </div>
      </div>
    );
  }

  // Calculate dynamic Monday baselines based on current date
  const today = new Date();
  const mondayWeek1 = getMonday(today);
  const mondayWeek2 = new Date(mondayWeek1);
  mondayWeek2.setDate(mondayWeek2.getDate() + 7);

  // Generate weekday arrays
  const week1Days = Array.from({ length: 5 }).map((_, i) => {
    const d = new Date(mondayWeek1);
    d.setDate(d.getDate() + i);
    return d;
  });

  const week2Days = Array.from({ length: 5 }).map((_, i) => {
    const d = new Date(mondayWeek2);
    d.setDate(d.getDate() + i);
    return d;
  });

  const currentWeekDays = activeWeek === 1 ? week1Days : week2Days;

  return (
    <div className="bg-background font-body text-on-background min-h-screen flex flex-col md:h-screen md:overflow-hidden w-full selection:bg-transparent">
      {/* Global Background Gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-surface-bright via-secondary-fixed to-primary-fixed/20 z-[-1]"></div>

      {/* Header */}
      <Header />

      {/* Main content grid */}
      <main className="flex-1 md:min-h-0 px-4 sm:px-6 md:px-10 lg:px-12 py-5 md:py-5 flex flex-col gap-5 md:grid md:grid-cols-12 md:grid-rows-6 md:gap-6 md:overflow-hidden">
        
        {/* Left Side: 5 Column Weekly Agenda Calendar (span 9) */}
        <div className="col-span-9 row-span-6 flex flex-col h-auto md:h-full md:min-h-0 pb-1 order-1">
          
          {/* Active Week Paging Indicators Banner */}
          <div className="flex items-center gap-3 md:gap-4 mb-4 shrink-0">
            <div className="flex items-center gap-1.5 p-1.5 bg-white/50 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm">
              <button
                type="button"
                aria-pressed={activeWeek === 1}
                onClick={() => setActiveWeek(1)}
                className={`px-4 md:px-5 py-2.5 min-h-[44px] rounded-xl text-xs font-black tracking-widest uppercase transition-colors duration-300 cursor-pointer whitespace-nowrap ${
                  activeWeek === 1 ? "bg-primary text-white shadow-sm hover:bg-primary/90" : "text-slate-700 font-bold hover:bg-slate-200/70"
                }`}
              >
                Minggu Ini
              </button>
              <button
                type="button"
                aria-pressed={activeWeek === 2}
                onClick={() => setActiveWeek(2)}
                className={`px-4 md:px-5 py-2.5 min-h-[44px] rounded-xl text-xs font-black tracking-widest uppercase transition-colors duration-300 cursor-pointer whitespace-nowrap ${
                  activeWeek === 2 ? "bg-primary text-white shadow-sm hover:bg-primary/90" : "text-slate-700 font-bold hover:bg-slate-200/70"
                }`}
              >
                Minggu Depan
              </button>
            </div>

            {!isMobile && (
              <button
                type="button"
                onClick={() => setIsAutoPaused((prev) => !prev)}
                aria-pressed={motionPaused}
                aria-label={motionPaused ? "Lanjutkan rotasi otomatis minggu dan gulir cuti" : "Jeda rotasi otomatis minggu dan gulir cuti"}
                className="min-h-[44px] px-3.5 flex items-center gap-2 rounded-xl bg-white/80 border border-slate-200/80 text-slate-800 hover:bg-white text-xs font-bold transition-colors"
              >
                {motionPaused ? <Play aria-hidden="true" size={14} /> : <Pause aria-hidden="true" size={14} />}
                <span>{motionPaused ? "Putar" : "Jeda"}</span>
              </button>
            )}
            
            {/* MD3 Tonal Pagination Dots */}
            <div aria-hidden="true" className="hidden sm:flex items-center gap-2 ml-auto bg-white/60 px-4 py-2.5 rounded-full border border-white/60">
              <div className={`h-2.5 rounded-full transition-all duration-300 ${activeWeek === 1 ? "bg-primary w-6" : "bg-slate-500/60 w-2.5"}`}></div>
              <div className={`h-2.5 rounded-full transition-all duration-300 ${activeWeek === 2 ? "bg-primary w-6" : "bg-slate-500/60 w-2.5"}`}></div>
            </div>
          </div>

          {/* Sliding Week viewport */}
          <div className="flex-grow relative overflow-hidden md:min-h-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWeek}
                initial={{ opacity: 0, x: activeWeek === 1 ? -150 : 150 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: activeWeek === 1 ? 150 : -150 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="flex flex-col gap-4 lg:gap-5 w-full h-auto md:grid md:grid-cols-5 md:h-full md:absolute md:inset-0"
              >
                {currentWeekDays.map((dayDate, index) => {
                  const { dateText, events } = getEventsForDate(dayDate);
                  const dayName = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][dayDate.getDay()];
                  const displayDate = dateText.split(/,\s+/)[1] || dateText;

                  return (
                    <div
                      key={dayName}
                      className="flex flex-col h-auto md:h-full md:min-h-0 bg-white/95 rounded-[2rem] p-4 lg:p-5 shadow-md border border-white/80 overflow-hidden"
                    >
                      {/* Day Header */}
                      <div className="pb-3 mb-3 border-b border-slate-200/70 flex flex-col shrink-0">
                        <h2 className="font-headline font-black text-2xl lg:text-3xl text-slate-800 leading-none">
                          {dayName}
                        </h2>
                        <span className="font-label text-[11px] font-bold text-cyan-800 uppercase tracking-wider mt-2 min-h-[2rem] leading-tight block">
                          {displayDate}
                        </span>
                      </div>

                      {/* Events list */}
                      <div className="flex-grow overflow-y-visible md:overflow-y-auto space-y-3 pr-1 scrollbar-none">
                        {events.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-center py-10 px-1">
                            <Calendar size={26} className="text-slate-500 mb-2" strokeWidth={1.5} />
                            <span className="font-body text-xs font-semibold text-slate-600 tracking-wide">
                              Tidak ada agenda
                            </span>
                          </div>
                        ) : (
                          events.map((event, eIdx) => (
                            <div
                              key={event.id || eIdx}
                              className="bg-white rounded-[1.2rem] p-3.5 lg:p-4 shadow-sm border border-slate-100 flex flex-col gap-2 hover:shadow-md transition-shadow duration-300"
                            >
                              {/* Title */}
                              <h3 className="font-headline font-black text-sm md:text-base text-slate-900 tracking-tight leading-snug">
                                {event.title}
                              </h3>

                              {/* Time */}
                              {event.timeText && (
                                <div className="flex items-center gap-1.5 text-xs text-cyan-800 font-extrabold font-label uppercase tracking-wider">
                                  <Clock size={14} className="shrink-0 text-cyan-800" strokeWidth={2.5} />
                                  <span>{event.timeText}</span>
                                </div>
                              )}

                              {/* Location */}
                              {event.location && (
                                <div className="flex items-start gap-1.5 text-xs text-slate-700 font-semibold font-body leading-normal">
                                  <MapPin size={14} className="shrink-0 mt-0.5 text-slate-600" strokeWidth={2} />
                                  <span>{event.location}</span>
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Side: Cuti List + Weather Widget (span 3) */}
        <div className="col-span-3 row-span-6 flex flex-col gap-4 h-auto md:h-full md:min-h-0 pb-1 order-2">
          
          {/* Cuti Pegawai Panel */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex-grow flex flex-col bg-white/95 rounded-[2rem] p-5 border border-white/80 shadow-md overflow-visible md:overflow-hidden h-auto md:min-h-0"
          >
            {/* Panel Title */}
            <div className="flex items-center gap-3 pb-3 mb-3 border-b border-slate-200/70 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-primary-container flex items-center justify-center text-on-primary-container shadow-sm">
                <Users size={18} strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="font-headline font-black text-xl text-slate-800 leading-none">
                  Cuti Pegawai
                </h2>
                <span className="font-label text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1 block">
                  {getCutiMonthTitle()}
                </span>
              </div>
            </div>

            {/* Scrollable Cuti List */}
            <div 
              ref={cutiContainerRef}
              className="flex-grow overflow-y-visible md:overflow-y-auto space-y-3 pr-1 scrollbar-none"
            >
              {data.cuti.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-2 py-10">
                  <span className="font-body text-xs font-semibold text-slate-600">
                    Tidak ada cuti bulan ini
                  </span>
                </div>
              ) : (
                data.cuti.map((leave, lIdx) => (
                  <div
                    key={leave.id || lIdx}
                    className="bg-white rounded-[1.2rem] p-4 border border-slate-100 flex flex-col gap-1.5 shadow-sm hover:shadow-md transition-shadow duration-300"
                  >
                    <span className="font-headline font-black text-sm text-slate-900">
                      {leave.employeeName}
                    </span>
                    <span className="font-label text-[10px] font-black text-cyan-800 flex items-center gap-1.5 bg-cyan-50/50 px-2.5 py-1 rounded-full w-max border border-cyan-100/50 uppercase tracking-wider">
                      <Calendar size={11} className="shrink-0 text-cyan-800" strokeWidth={2.5} />
                      <span>{leave.dateRange}</span>
                    </span>
                  </div>
                ))
              )}
            </div>
          </motion.div>

          {/* Compact Weather Widget */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="hidden md:block shrink-0"
          >
            <HourlyWeather compact />
          </motion.div>

        </div>
      </main>

      {/* Footer Announcement Marquee */}
      <AnnouncementTicker />
    </div>
  );
};
