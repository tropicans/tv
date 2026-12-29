import React, { useEffect, useRef, useState } from "react";
import { useAnimationFrame } from "framer-motion";
import { Calendar, CalendarDays, MapPin, Pause, Play, Users, Video } from "lucide-react";
import { Meeting } from "../types";

interface Props {
  meetings: Meeting[];
}

function formatDate(startIso: string, endIso: string | null): string {
  const d1 = new Date(startIso);
  const formattedStart = d1.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
  
  if (!endIso) return formattedStart;
  
  const d2 = new Date(endIso);
  const formattedEnd = d2.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
  
  if (formattedStart === formattedEnd) {
    return formattedStart;
  }
  
  if (d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear()) {
    return `${d1.getDate()} - ${formattedEnd}`;
  }
  
  return `${formattedStart} - ${formattedEnd}`;
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "in_progress":
      return "Sedang Berlangsung";
    case "confirmed":
      return "Terkonfirmasi";
    case "pending":
      return "Menunggu";
    case "cancelled":
      return "Dibatalkan";
    default:
      return status;
  }
}

function getStatusStyle(status: string): string {
  if (status === "in_progress") return "font-bold uppercase text-blue-700";
  return "text-slate-700";
}

function renderLocationIcon(locationType: string, className: string) {
  return locationType === "virtual" ? (
    <Video aria-hidden="true" className={className} />
  ) : (
    <MapPin aria-hidden="true" className={className} />
  );
}

const MeetingList: React.FC<Props> = ({ meetings: rawMeetings }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const yPos = useRef(0);
  const pauseTime = useRef(0);
  const pausedIndices = useRef<Set<number>>(new Set());

  // Urutkan jadwal secara kronologis tanpa memfilternya (tetap agenda sebulan)
  const sortedMeetings = [...rawMeetings].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  
  // Group duplicate meetings with same title and exact same time
  const groupedMap = new Map<string, Meeting>();
  for (const m of sortedMeetings) {
    const key = `${m.title.trim()}-${new Date(m.startTime).getTime()}`;
    if (groupedMap.has(key)) {
      const existing = groupedMap.get(key)!;
      if (!existing.location.includes(m.location)) {
        existing.location = `${existing.location}, ${m.location}`;
      }
    } else {
      groupedMap.set(key, { ...m });
    }
  }
  const meetings = Array.from(groupedMap.values());

  const scrollPaused = isPaused || prefersReducedMotion;
  const needsScroll = meetings.length > 2;
  const displayedMeetings = (needsScroll && !isMobile) ? [...meetings, ...meetings] : meetings;

  const isToday = (dateIso: string) => {
    const d = new Date(dateIso);
    const today = new Date();
    return d.getDate() === today.getDate() &&
           d.getMonth() === today.getMonth() &&
           d.getFullYear() === today.getFullYear();
  };

  const now = Date.now();
  let nextUpcomingIndex = meetings.findIndex(m => {
    const endTime = m.endTime ? new Date(m.endTime).getTime() : new Date(m.startTime).getTime() + 2 * 60 * 60 * 1000;
    return endTime >= now;
  });
  if (nextUpcomingIndex === -1) nextUpcomingIndex = 0;

  useAnimationFrame((time, delta) => {
    if (isMobile || scrollPaused) {
      if (isMobile && contentRef.current && contentRef.current.style.transform) {
        contentRef.current.style.transform = "";
      }
      return;
    }
    if (!needsScroll || !containerRef.current || !contentRef.current) return;

    if (pauseTime.current > 0) {
      pauseTime.current -= delta;
      return;
    }

    const containerHeight = containerRef.current.offsetHeight;
    const contentHeight = contentRef.current.offsetHeight / 2;
    const speed = 0.05; 

    yPos.current -= speed * delta;

    if (Math.abs(yPos.current) >= contentHeight) {
      yPos.current = 0;
      pausedIndices.current.clear();
    }

    contentRef.current.style.transform = `translateY(${yPos.current}px)`;

    const highlightedElements = contentRef.current.querySelectorAll('.agenda-highlighted');
    const currentVisualCenter = Math.abs(yPos.current) + (containerHeight / 2);

    for (let i = 0; i < highlightedElements.length; i++) {
      const target = highlightedElements[i] as HTMLElement;
      const targetIndexAttr = target.getAttribute('data-index');
      const targetIndex = targetIndexAttr ? parseInt(targetIndexAttr, 10) : i;

      if (pausedIndices.current.has(targetIndex)) {
        continue;
      }

      const targetCenterY = target.offsetTop + target.offsetHeight / 2;

      // Cek jika titik tengah target sudah mencapai atau melewati titik tengah container
      if (currentVisualCenter >= targetCenterY) {
        pauseTime.current = 4000; // Pause 4 detik
        pausedIndices.current.add(targetIndex);
        
        // Snap posisi presisi di tengah
        yPos.current = -(targetCenterY - containerHeight / 2);
        contentRef.current.style.transform = `translateY(${yPos.current}px)`;
        break; // Hanya pause untuk satu item pada satu waktu
      }
    }
  });

  return (
    <section className="col-span-7 row-span-6 bg-[#8EC5E8] rounded-3xl shadow-md p-6 md:p-8 flex flex-col gap-5 border border-white/50 h-auto md:h-full md:min-h-0 overflow-visible md:overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/15 pb-4 shrink-0">
        <h2 className="font-headline text-xl md:text-2xl font-extrabold text-slate-900 flex items-center gap-3">
          <CalendarDays aria-hidden="true" className="w-7 h-7 text-slate-900 shrink-0" />
          Agenda {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
        </h2>
        <div className="flex items-center gap-2 shrink-0">
          {needsScroll && !isMobile && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={scrollPaused}
              aria-label={scrollPaused ? "Lanjutkan gulir otomatis agenda" : "Jeda gulir otomatis agenda"}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/80 text-slate-900 hover:bg-white transition-colors"
            >
              {scrollPaused ? <Play aria-hidden="true" className="w-4 h-4" /> : <Pause aria-hidden="true" className="w-4 h-4" />}
            </button>
          )}
          <span className="font-label text-xs font-black text-slate-900 bg-white/85 px-3 py-1.5 rounded-full uppercase tracking-wider whitespace-nowrap">
            {meetings.length} Kegiatan
          </span>
        </div>
      </div>
      
      {meetings.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center bg-white/80 rounded-2xl p-8">
          <Calendar aria-hidden="true" className="w-10 h-10 text-slate-700 mb-3" />
          <p className="font-headline font-bold text-lg text-slate-900">
            Belum ada agenda rapat bulan ini
          </p>
          <p className="font-body text-sm text-slate-700 mt-1">
            Jadwal akan tampil otomatis setelah data kegiatan disinkronkan.
          </p>
        </div>
      ) : (
        <div 
          ref={containerRef}
          className={`flex-1 flex flex-col relative px-1 ${scrollPaused && !isMobile ? "overflow-y-auto" : "overflow-hidden"}`}
          style={{
            WebkitMaskImage: needsScroll && !scrollPaused && !isMobile ? 'linear-gradient(to bottom, transparent, black 8%, black 92%, transparent)' : 'none',
            maskImage: needsScroll && !scrollPaused && !isMobile ? 'linear-gradient(to bottom, transparent, black 8%, black 92%, transparent)' : 'none'
          }}
        >
          <div 
            ref={contentRef}
            className="flex flex-col gap-4 py-1"
          >
            {displayedMeetings.map((meeting, arrayIndex) => {
              const index = arrayIndex % meetings.length;
              const isDuplicate = arrayIndex >= meetings.length;
              const isActive = meeting.status === "in_progress";
              // Highlight all meetings scheduled for today, or the closest upcoming meeting if there are none today
              const isHighlighted = isActive || isToday(meeting.startTime) || index === nextUpcomingIndex;

              return (
                <div
                  key={`${meeting.id}-${arrayIndex}`}
                  data-index={arrayIndex}
                  aria-hidden={isDuplicate ? true : undefined}
                  className={`p-5 md:p-6 rounded-2xl transition-colors duration-300 shrink-0 ${
                    isHighlighted 
                      ? "bg-white text-slate-900 shadow-sm ring-2 ring-primary/30 agenda-highlighted" 
                      : "bg-white/60 text-slate-900 border border-white/60"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <div className={`flex items-center gap-2 font-label text-sm font-black px-3 py-1.5 rounded-lg leading-none ${isHighlighted ? 'text-blue-800 bg-blue-50' : 'text-slate-800 bg-white/80'}`}>
                      <span>{formatDate(meeting.startTime, meeting.endTime)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {meeting.status !== "confirmed" && (
                        <span className={`text-xs font-extrabold uppercase tracking-wider ${getStatusStyle(meeting.status)}`}>
                          {getStatusLabel(meeting.status)}
                        </span>
                      )}
                      {isActive ? (
                        <Users aria-hidden="true" className={`w-5 h-5 ${isHighlighted ? 'text-blue-800' : 'text-slate-700'}`} />
                      ) : (
                        renderLocationIcon(meeting.locationType, `w-5 h-5 ${isHighlighted ? 'text-blue-800' : 'text-slate-700'}`)
                      )}
                    </div>
                  </div>
                  {(() => {
                    let displayTitle = meeting.title;
                    let institution = null;
                    
                    const matchHyphen = displayTitle.match(/^(.*)\s+-\s+(.+)$/);
                    if (matchHyphen) {
                      displayTitle = matchHyphen[1];
                      institution = matchHyphen[2];
                    } else {
                      const matchParen = displayTitle.match(/^(.*)\s*\((.+)\)$/);
                      if (matchParen) {
                        displayTitle = matchParen[1];
                        institution = matchParen[2];
                      }
                    }
                    
                    return (
                      <div className="mb-3">
                        <h3 className="font-headline font-extrabold text-lg leading-tight line-clamp-2">
                          {displayTitle}
                        </h3>
                        {institution && (
                          <div className={`font-label text-xs uppercase tracking-wider mt-1 font-bold ${isHighlighted ? 'text-blue-800' : 'text-slate-700'}`}>
                            {institution}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  <div className="flex flex-wrap gap-2">
                    {meeting.location.split(', ').map((loc, i) => (
                      <div key={i} className={`inline-flex items-center gap-2 font-label text-sm font-black px-3 py-1.5 rounded-lg leading-none ${isHighlighted ? 'text-blue-800 bg-blue-50' : 'text-slate-800 bg-white/80'}`}>
                        {renderLocationIcon(meeting.locationType, "w-4 h-4 shrink-0")}
                        <span>{loc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default MeetingList;
