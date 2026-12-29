import React, { useEffect, useState } from "react";
import { AlertTriangle, CarFront, Newspaper, TrendingUp, Megaphone, ShieldAlert, Pause, Play } from "lucide-react";
import { useTickerData } from "../hooks/useTickerData";

export const AnnouncementTicker = () => {
  const { tickerData, loading, error } = useTickerData();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const marqueePaused = isPaused || prefersReducedMotion;

  // If there's an active earthquake alert (mag >= 5.0)
  const isAlertActive = !!tickerData?.bmkgAlert;

  const allItems = [
    {
      label: "INFO INTERNAL",
      text: loading ? "" : tickerData?.announcements || "",
      icon: Megaphone,
      badgeClass: "bg-purple-700 text-white",
      iconColor: "text-purple-700",
    },
    {
      label: "GEMPA TERKINI",
      text: loading ? "" : tickerData?.bmkg || "",
      icon: AlertTriangle,
      badgeClass: isAlertActive ? "bg-white text-red-700 font-extrabold" : "bg-red-700 text-white",
      iconColor: "text-red-700",
    },
    {
      label: "LALU LINTAS",
      text: loading ? "" : tickerData?.traffic || "",
      icon: CarFront,
      badgeClass: "bg-blue-700 text-white",
      iconColor: "text-blue-700",
    },
    {
      label: "BERITA TERKINI",
      text: loading ? "" : tickerData?.news || "",
      icon: Newspaper,
      badgeClass: "bg-emerald-700 text-white",
      iconColor: "text-emerald-700",
    },
    {
      label: "INFO PASAR",
      text: loading ? "" : tickerData?.finance || "",
      icon: TrendingUp,
      badgeClass: "bg-amber-700 text-white",
      iconColor: "text-amber-700",
    },
  ];

  // Hanya tampilkan kategori yang memiliki data nyata
  const items = allItems.filter(item => item.text.length > 0);

  // Adjust theme depending on alert state
  const containerBg = "bg-[#8EC5E8] text-slate-900";
  const dividerColor = "bg-black/10";
  const borderDivider = "border-black/5";

  return (
    <footer className={`relative w-full shrink-0 z-40 flex flex-col md:flex-row md:items-center md:h-16 ${containerBg} shadow-lg overflow-hidden transition-colors duration-500`}>
      {/* Mobile top bar / Desktop left title */}
      <div className="flex items-center justify-between md:justify-center md:h-full w-full md:w-auto px-4 py-1.5 md:px-6 md:py-0 bg-black/10 border-b md:border-b-0 md:border-r border-black/10 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <span className="font-label font-black text-slate-900 text-xs md:text-sm tracking-[0.15em] uppercase flex items-center gap-2 whitespace-nowrap">
            {isAlertActive && (
              <ShieldAlert aria-hidden="true" className="w-4 h-4 md:w-5 md:h-5 text-red-700" />
            )}
            <span>Info Terkini</span>
          </span>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={marqueePaused}
              aria-label={marqueePaused ? "Lanjutkan teks berjalan" : "Jeda teks berjalan"}
              className="min-h-[44px] min-w-[44px] md:min-h-[36px] md:min-w-[36px] flex items-center justify-center rounded-lg text-slate-900 hover:bg-white/40 transition-colors"
            >
              {marqueePaused ? <Play aria-hidden="true" className="w-4 h-4" /> : <Pause aria-hidden="true" className="w-4 h-4" />}
            </button>
          )}
        </div>
        {/* Compact logos & status on mobile */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <img src="/Logo_BerAKHLAK.svg.png" alt="BerAKHLAK" width={105} height={40} className="h-6 w-auto object-contain" />
          <img src="/Logo-Bangga-Melayani-Bangsa.png" alt="Bangga Melayani Bangsa" width={40} height={30} className="h-7 w-auto object-contain" />
          <div className="flex items-center gap-1.5 text-slate-900 font-label text-[11px] font-black uppercase whitespace-nowrap">
            <div aria-hidden="true" className={`w-2 h-2 rounded-full ${isAlertActive ? 'bg-red-700' : error ? 'bg-amber-700' : 'bg-emerald-700'}`}></div>
            <span>{isAlertActive ? "ALERT" : error ? "Gangguan" : "Online"}</span>
          </div>
        </div>
      </div>
      
      {/* Marquee Content */}
      <div className={`w-full md:flex-1 md:min-w-0 relative h-12 md:h-full flex items-center ${marqueePaused ? "overflow-x-auto px-4" : "overflow-hidden"}`}>
        {loading ? (
          <div role="status" className="flex items-center justify-center w-full h-full px-4">
            <span className="font-body text-sm text-slate-900 font-medium tracking-wide">
              Memuat informasi terkini...
            </span>
          </div>
        ) : error && !tickerData ? (
          <div role="alert" className="flex items-center justify-center w-full h-full px-4">
            <span className="font-body text-sm text-red-900 font-bold tracking-wide">
              Gagal memuat informasi terkini.
            </span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex items-center justify-center w-full h-full px-4">
            <span className="font-body text-sm text-slate-900 font-medium tracking-wide">
              Tidak ada informasi saat ini.
            </span>
          </div>
        ) : (
          <div 
            className={`whitespace-nowrap flex items-center gap-12 md:gap-20 text-current font-body text-sm md:text-base font-bold tracking-wide h-full ${marqueePaused ? "" : "animate-marquee will-change-transform"}`}
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              animationPlayState: marqueePaused ? "paused" : "running",
            }}
          >
            {items.map((item, i) => {
              const Icon = item.icon;
              return (
                <span key={i} className="flex items-center gap-4 md:gap-6" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>
                  <span aria-hidden="true" className="w-2 h-2 rounded-full bg-slate-800"></span>
                  <span className="flex items-center gap-3 bg-white/80 px-4 py-1.5 rounded-xl border border-white/60">
                    {/* Category Badge */}
                    <span className={`font-label text-xs font-black px-2.5 py-0.5 rounded-md tracking-wider ${item.badgeClass}`}>
                      {item.label}
                    </span>
                    
                    {/* Icon & Message */}
                    <span className="flex items-center gap-2">
                      <Icon aria-hidden="true" className={`w-5 h-5 ${item.iconColor}`} />
                      <span className="font-semibold tracking-wide text-slate-900">{item.text}</span>
                    </span>
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Right Logos / Status */}
      <div className={`hidden md:flex px-5 h-full items-center gap-4 bg-black/5 border-l ${borderDivider} shrink-0`}>
        <img src="/Logo_BerAKHLAK.svg.png" alt="BerAKHLAK" width={105} height={40} className="h-10 w-auto object-contain" />
        <img src="/Logo-Bangga-Melayani-Bangsa.png" alt="Bangga Melayani Bangsa" width={64} height={48} className="h-12 w-auto object-contain" />
        <div className={`${dividerColor} border-l h-8 mx-1`}></div>
        <div className="flex items-center gap-2 text-slate-900 font-label text-xs font-black uppercase tracking-wider whitespace-nowrap">
          <div aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${isAlertActive ? 'bg-red-700' : error ? 'bg-amber-700' : 'bg-emerald-700'}`}></div>
          <span>{isAlertActive ? "ALERT ACTIVE" : error ? "Gangguan Koneksi" : "System Online"}</span>
        </div>
      </div>
    </footer>
  );
};
