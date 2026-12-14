import React, { useEffect, useState } from 'react';
import { CloudRain, CloudSun, Drop, Sun, Wind } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { apiFetch } from '../lib/api';
import { MAHARASHTRA_DISTRICTS } from '../data/maharashtraLocations';

interface WeatherData {
  source: string;
  current: { temperature: number; humidity: number; windSpeed: number; weatherCode: number };
  daily: Array<{ date: string; tempMax: number; tempMin: number; rainChance: number; weatherCode: number }>;
}

export function WeatherWidget() {
  const { t, lang } = useLanguage();
  const [selectedDistrict, setSelectedDistrict] = useState(MAHARASHTRA_DISTRICTS[0]);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    apiFetch<WeatherData>(`/api/weather?lat=${selectedDistrict.lat}&lng=${selectedDistrict.lng}`)
      .then(setWeather)
      .catch(() => {});
  }, [selectedDistrict]);

  const weatherIcon = (code: number, size = 28) => {
    if (code >= 51) return <CloudRain size={size} weight="fill" className="text-sky-600" />;
    if (code >= 2) return <CloudSun size={size} weight="fill" className="text-amber-500" />;
    return <Sun size={size} weight="fill" className="text-amber-500" />;
  };

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">{t.home.weatherTitle}</h2>
          <p className="text-xs text-slate-600">{t.home.weatherSubtitle}</p>
        </div>
        <select
          aria-label={t.workers.districtFilter}
          value={selectedDistrict.name}
          onChange={(e) => {
            const found = MAHARASHTRA_DISTRICTS.find((d) => d.name === e.target.value);
            if (found) setSelectedDistrict(found);
          }}
          className="sm-input min-h-[42px] py-1.5 text-sm font-semibold"
        >
          {MAHARASHTRA_DISTRICTS.map((d) => (
            <option key={d.name} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {weather && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="md:col-span-2 flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 p-4">
            <div className="flex items-center gap-3">
              {weatherIcon(weather.current.weatherCode, 42)}
              <div>
                <div className="text-3xl font-extrabold text-emerald-950">{weather.current.temperature}°C</div>
                <div className="text-xs font-semibold text-emerald-800">{selectedDistrict.name}</div>
              </div>
            </div>
            <div className="space-y-1 text-xs font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <Drop size={15} className="text-sky-600" />
                {t.home.humidity}: {weather.current.humidity}%
              </div>
              <div className="flex items-center gap-1.5">
                <Wind size={15} className="text-slate-600" />
                {t.home.wind}: {weather.current.windSpeed} km/h
              </div>
            </div>
          </div>

          <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {weather.daily.map((d) => (
              <div key={d.date} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center">
                <div className="text-xs font-bold text-slate-700">
                  {new Date(`${d.date}T00:00:00`).toLocaleDateString(lang === 'en' ? 'en-IN' : `${lang}-IN`, {
                    weekday: 'short',
                    day: 'numeric',
                  })}
                </div>
                <div className="my-1.5 flex justify-center">{weatherIcon(d.weatherCode, 26)}</div>
                <div className="text-sm font-extrabold text-slate-900">
                  {d.tempMax}° / <span className="text-slate-500">{d.tempMin}°</span>
                </div>
                <div className="text-[11px] font-semibold text-sky-700">
                  {t.home.rainChance}: {d.rainChance}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
