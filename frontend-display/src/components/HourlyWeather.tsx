import React, { useEffect, useState } from "react";
import { Sun, Cloud, CloudSun, CloudFog, CloudDrizzle, CloudLightning, Snowflake, CloudRain, MapPin } from "lucide-react";

interface WeatherData {
  time: string[];
  temperature_2m: number[];
  weather_code: number[];
}

interface Forecast {
  time: string;
  temp: number;
  code: number;
}

const getWeatherIcon = (code: number, size: number = 64, className: string = "") => {
  if (code === 0) return <Sun size={size} className={`text-yellow-500 ${className}`} strokeWidth={2.5} />;
  if (code === 1 || code === 2) return <CloudSun size={size} className={`text-sky-500 ${className}`} strokeWidth={2} />;
  if (code === 3) return <Cloud size={size} className={`text-slate-400 ${className}`} strokeWidth={2} />;
  if (code === 45 || code === 48) return <CloudFog size={size} className={`text-slate-400 ${className}`} strokeWidth={2} />;
  if (code >= 51 && code <= 55) return <CloudDrizzle size={size} className={`text-blue-400 ${className}`} strokeWidth={2} />;
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return <CloudRain size={size} className={`text-blue-500 ${className}`} strokeWidth={2} />;
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return <Snowflake size={size} className={`text-sky-300 ${className}`} strokeWidth={2} />;
  if (code >= 95 && code <= 99) return <CloudLightning size={size} className={`text-amber-500 ${className}`} strokeWidth={2} />;
  return <CloudSun size={size} className={`text-sky-500 ${className}`} strokeWidth={2} />;
};

interface HourlyWeatherProps {
  compact?: boolean;
}

export const HourlyWeather: React.FC<HourlyWeatherProps> = ({ compact = false }) => {
  const [forecast, setForecast] = useState<Forecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const lat = -6.2925;
        const lon = 106.7972;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,weather_code&timezone=Asia%2FJakarta&forecast_days=2`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Weather request failed");
        const data = await res.json();
        
        const hourly: WeatherData = data.hourly;
        const now = new Date();
        const currentMs = now.getTime();
        const futureForecasts: Forecast[] = [];
        
        for (let i = 0; i < hourly.time.length; i++) {
          const forecastTime = new Date(hourly.time[i]).getTime();
          // Include current hour
          if (forecastTime >= currentMs - 3600000) {
            futureForecasts.push({
              time: hourly.time[i],
              temp: Math.round(hourly.temperature_2m[i]),
              code: hourly.weather_code[i]
            });
            if (futureForecasts.length === 5) break;
          }
        }
        
        setForecast(futureForecasts);
        setError(false);
      } catch (e) {
        console.error("Failed to fetch weather", e);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWeather();
    const interval = setInterval(fetchWeather, 30 * 60 * 1000); // 30 mins
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <section
        role="status"
        className={`${compact ? "w-full py-4" : "hidden md:flex col-span-5 row-span-1 h-full"} bg-white/80 rounded-2xl px-6 items-center justify-center border border-white/60`}
      >
        <span className="font-body text-sm font-medium text-slate-700">
          Memuat prakiraan cuaca Cilandak...
        </span>
      </section>
    );
  }

  if (error || forecast.length === 0) {
    return (
      <section
        role="status"
        className={`${compact ? "w-full py-4" : "hidden md:flex col-span-5 row-span-1 h-full"} bg-white/80 rounded-2xl px-6 items-center justify-center border border-white/60`}
      >
        <span className="font-body text-sm font-medium text-slate-700">
          Prakiraan cuaca Cilandak belum tersedia.
        </span>
      </section>
    );
  }

  const current = forecast[0];
  const nextHours = forecast.slice(1);

  if (compact) {
    return (
      <section className="w-full bg-white/80 backdrop-blur-xl rounded-2xl px-4 py-3 shadow-sm flex flex-col gap-2.5 border border-white/60 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin size={14} className="text-primary shrink-0" strokeWidth={2.5} />
            <span className="font-label text-[11px] font-bold text-slate-700 uppercase tracking-wider truncate">
              Cilandak
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-2xl font-headline font-black text-slate-800 tracking-tight tabular-nums leading-none">
              {current.temp}°
            </span>
            {getWeatherIcon(current.code, 26)}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {nextHours.map((f, i) => {
            const timeStr = f.time.substring(11, 16);
            return (
              <div key={i} className="flex flex-col items-center gap-1 min-w-0">
                <span className="font-label text-[11px] text-slate-600 font-bold tabular-nums leading-none">
                  {timeStr}
                </span>
                {getWeatherIcon(f.code, 20)}
                <span className="font-headline font-extrabold text-sm text-slate-800 tabular-nums leading-none">
                  {f.temp}°
                </span>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="hidden md:flex col-span-5 row-span-1 bg-white/70 backdrop-blur-2xl rounded-[1.5rem] px-6 lg:px-8 py-2.5 shadow-sm items-center justify-between gap-4 border border-white/60 h-full min-h-0 overflow-hidden">
      {/* Current Weather (Left Side) */}
      <div className="flex flex-col border-r border-slate-200/60 pr-5 lg:pr-7 shrink-0 justify-center">
        <div className="flex items-center gap-1.5 mb-0.5">
          <MapPin size={15} className="text-primary" strokeWidth={2.5} />
          <span className="font-label text-[11px] font-bold text-slate-600 uppercase tracking-widest">Cilandak</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-4xl lg:text-5xl font-headline font-black text-slate-800 tracking-tighter tabular-nums leading-none">
            {current.temp}°
          </span>
          <div className="drop-shadow-sm">
            {getWeatherIcon(current.code, 40)}
          </div>
        </div>
      </div>

      {/* Hourly Forecast (Right Side) */}
      <div className="flex-grow flex justify-between items-center pl-1 min-w-0">
        {nextHours.map((f, i) => {
          const timeStr = f.time.substring(11, 16);
          return (
            <div key={i} className="flex flex-col items-center gap-1 min-w-0">
              <span className="font-label text-xs text-slate-600 font-bold tabular-nums tracking-wider leading-none">{timeStr}</span>
              <div className="drop-shadow-sm">
                {getWeatherIcon(f.code, 24)}
              </div>
              <span className="font-headline font-black text-base text-slate-800 tabular-nums leading-none">{f.temp}°</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
