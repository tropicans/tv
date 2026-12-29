import React, { useState } from "react";
import { useClock } from "../hooks/useClock";

const Header: React.FC = () => {
  const { time, dateStr } = useClock();
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="relative w-full shrink-0 z-40 flex flex-col md:flex-row justify-between items-center gap-3 md:gap-0 px-4 sm:px-6 md:px-12 py-4 md:py-5 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
      <div className="flex flex-col md:flex-row items-center text-center md:text-left gap-3 md:gap-5">
        <div className="flex items-center gap-4">
          {logoFailed ? (
            <div className="h-14 w-14 rounded-xl bg-primary text-white font-headline font-extrabold text-xs flex items-center justify-center leading-tight text-center">
              SETNEG RI
            </div>
          ) : (
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Logo_Setneg_RI.svg/960px-Logo_Setneg_RI.svg.png"
              alt="Logo Kementerian Sekretariat Negara RI"
              width={56}
              height={56}
              onError={() => setLogoFailed(true)}
              className="h-14 w-14 object-contain"
            />
          )}
        </div>
        <div>
          <h1 className="text-lg md:text-xl font-black tracking-wide text-cyan-900 font-headline uppercase leading-tight">
            KEMENTERIAN SEKRETARIAT NEGARA RI
          </h1>
          <p className="text-xs font-label font-bold text-cyan-800 tracking-wider uppercase mt-1">
            Pusat Pengembangan Kompetensi ASN
          </p>
        </div>
      </div>
      <div className="flex flex-col items-center md:items-end">
        <div className="font-headline font-extrabold tracking-tight text-4xl md:text-5xl lg:text-6xl text-slate-900 tabular-nums leading-none">
          {time}
        </div>
        <div className="font-label uppercase tracking-wider text-xs md:text-sm text-cyan-800 font-bold mt-1.5 text-center md:text-right">
          {dateStr}
        </div>
      </div>
    </header>
  );
};

export default Header;
