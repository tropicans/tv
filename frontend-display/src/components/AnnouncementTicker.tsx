import React from "react";
import { AlertTriangle, CarFront, Newspaper, TrendingUp, Megaphone, ShieldAlert } from "lucide-react";
import { useTickerData } from "../hooks/useTickerData";

export const AnnouncementTicker = () => {
  const { tickerData, loading, error } = useTickerData();

  // If there's an active earthquake alert (mag >= 5.0)
  const isAlertActive = !!tickerData?.bmkgAlert;

  const allItems = [
    {
      label: "INFO INTERNAL",
      text: loading ? "" : tickerData?.announcements || "",
      icon: Megaphone,
      badgeClass: "bg-purple-500 text-white",
      iconColor: "text-purple-500",
    },
    {
      label: "GEMPA TERKINI",
      text: loading ? "" : tickerData?.bmkg || "",
      icon: AlertTriangle,
      badgeClass: isAlertActive ? "bg-white text-red-600 animate-pulse font-extrabold" : "bg-red-500 text-white",
      iconColor: isAlertActive ? "text-white" : "text-red-500",
    },
    {
      label: "LALU LINTAS",
      text: loading ? "" : tickerData?.traffic || "",
      icon: CarFront,
      badgeClass: "bg-blue-600 text-white",
      iconColor: "text-blue-600",
    },
    {
      label: "BERITA TERKINI",
      text: loading ? "" : tickerData?.news || "",
      icon: Newspaper,
      badgeClass: "bg-emerald-600 text-white",
      iconColor: "text-emerald-600",
    },
    {
      label: "INFO PASAR",
      text: loading ? "" : tickerData?.finance || "",
      icon: TrendingUp,
      badgeClass: "bg-amber-600 text-white",
      iconColor: "text-amber-600",
    },
  ];

  // Hanya tampilkan kategori yang memiliki data nyata
  const items = allItems.filter(item => item.text.length > 0);

  // Adjust theme depending on alert state
  const containerBg = "bg-[#8EC5E8] text-slate-900";
  const dividerColor = "bg-black/10";
  const borderDivider = "border-black/5";

  return (
    <footer className={`relative w-full shrink-0 z-40 flex flex-col md:flex-row md:items-center md:h-16 ${containerBg} shadow-2xl overflow-hidden transition-colors duration-500`}>
      {/* Mobile top bar / Desktop left title */}
      <div className="flex items-center justify-between md:justify-center md:h-full w-full md:w-auto px-4 py-2 md:px-8 md:py-0 bg-black/10 border-b md:border-b-0 md:border-r border-black/5 shrink-0">
        <span className="font-label font-black text-slate-900 text-xs md:text-sm tracking-[0.2em] md:tracking-[0.3em] uppercase flex items-center gap-2 whitespace-nowrap">
          {isAlertActive && (
            <ShieldAlert className="w-4 h-4 md:w-5 md:h-5 text-red-600 animate-bounce" />
          )}
          <span>Info Terkini</span>
        </span>
        {/* Compact logos & status on mobile */}
        <div className="flex md:hidden items-center gap-3 shrink-0">
          <img src="/Logo_BerAKHLAK.svg.png" alt="BerAKHLAK" className="h-6 w-auto object-contain" />
          <img src="/Logo-Bangga-Melayani-Bangsa.png" alt="Bangga Melayani Bangsa" className="h-7 w-auto object-contain" />
          <div className="flex items-center gap-1.5 text-slate-900 font-label text-[10px] font-black uppercase tracking-wider whitespace-nowrap">
            <div className={`w-2 h-2 rounded-full ${isAlertActive ? 'bg-red-600 animate-ping' : 'bg-green-700'}`}></div>
            <span>{isAlertActive ? "ALERT" : "Online"}</span>
          </div>
        </div>
      </div>
      
      {/* Marquee Content */}
      <div className="w-full md:flex-1 md:min-w-0 overflow-hidden relative h-12 md:h-full flex items-center">
        {loading ? (
          <div className="flex items-center justify-center w-full h-full px-4">
            <span className="font-body text-sm text-slate-800 tracking-wide">
              Memuat informasi terkini...
            </span>
          </div>
        ) : error && !tickerData ? (
          <div className="flex items-center justify-center w-full h-full px-4">
            <span className="font-body text-sm text-red-800 font-semibold tracking-wide">
              Gagal memuat informasi terkini.
            </span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex items-center justify-center w-full h-full px-4">
            <span className="font-body text-sm text-slate-800 tracking-wide">
              Tidak ada informasi saat ini.
            </span>
          </div>
        ) : (
          <div 
            className="whitespace-nowrap animate-marquee flex items-center gap-12 md:gap-20 text-current font-body text-sm md:text-base font-bold tracking-wide h-full will-change-transform"
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
          >
            {items.map((item, i) => {
              const Icon = item.icon;
              return (
                <span key={i} className="flex items-center gap-4 md:gap-6" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-800 opacity-60"></span>
                  <span className="flex items-center gap-3 bg-white/30 backdrop-blur-md px-4 py-1.5 rounded-full shadow-inner border border-white/40">
                    {/* Category Badge */}
                    <span className={`font-label text-xs font-black px-2.5 py-0.5 rounded-full tracking-wider ${item.badgeClass}`}>
                      {item.label}
                    </span>
                    
                    {/* Icon & Message */}
                    <span className="flex items-center gap-2">
                      <Icon className={`w-5 h-5 ${item.iconColor}`} />
                      <span className="font-medium tracking-wide text-slate-900">{item.text}</span>
                    </span>
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Right Logos / Status */}
      <div className={`hidden md:flex px-6 h-full items-center gap-5 bg-black/5 border-l ${borderDivider} shrink-0`}>
        <img src="/Logo_BerAKHLAK.svg.png" alt="BerAKHLAK" className="h-10 w-auto object-contain" />
        <img src="/Logo-Bangga-Melayani-Bangsa.png" alt="Bangga Melayani Bangsa" className="h-12 w-auto object-contain" />
        <div className={`${dividerColor} border-l h-8 mx-1`}></div>
        <div className={`flex items-center gap-2 text-slate-800 font-label text-[10px] font-black uppercase tracking-[0.25em] whitespace-nowrap`}>
          <div className={`w-2 h-2 rounded-full ${isAlertActive ? 'bg-red-600 animate-ping' : 'bg-green-700'} shadow-none`}></div>
          <span>{isAlertActive ? "ALERT ACTIVE" : "System Online"}</span>
        </div>
      </div>
    </footer>
  );
};
