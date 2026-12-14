import React, { useMemo, useState } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';

export interface AvailabilityEntry {
  date: string;
  status: 'available' | 'booked' | 'pending' | 'unavailable';
  note?: string;
}

interface AvailabilityCalendarProps {
  entries: AvailabilityEntry[];
  selectedStart?: string;
  selectedEnd?: string;
  interactive?: boolean;
  onDateClick?: (dateIso: string, currentStatus: AvailabilityEntry['status']) => void;
}

const WEEKDAYS_BY_LANG = {
  mr: ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

export function AvailabilityCalendar({
  entries,
  selectedStart,
  selectedEnd,
  interactive = false,
  onDateClick,
}: AvailabilityCalendarProps) {
  const { lang, t } = useLanguage();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const statusMap = useMemo(() => {
    const map = new Map<string, AvailabilityEntry>();
    for (const e of entries) {
      map.set(e.date, e);
    }
    return map;
  }, [entries]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayIso = new Date().toISOString().slice(0, 10);

  const monthTitle = cursor.toLocaleDateString(lang === 'en' ? 'en-IN' : `${lang}-IN`, {
    month: 'long',
    year: 'numeric',
  });

  const cells: Array<{ day: number | null; iso?: string }> = [];
  for (let i = 0; i < firstDayWeekday; i++) cells.push({ day: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push({ day: d, iso: `${year}-${mm}-${dd}` });
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="text-base font-bold text-slate-900">{t.calendar.title}</h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={t.calendar.prevMonth}
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100"
          >
            <CaretLeft size={18} />
          </button>
          <span className="min-w-[130px] text-center text-sm font-bold text-slate-800">{monthTitle}</span>
          <button
            type="button"
            aria-label={t.calendar.nextMonth}
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100"
          >
            <CaretRight size={18} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="mb-3 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-900 border border-emerald-300">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> {t.calendar.available}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-100 px-2.5 py-1 text-red-900 border border-red-300">
          <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> {t.calendar.booked}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900 border border-amber-300">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> {t.calendar.pending}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-2.5 py-1 text-slate-800 border border-slate-300">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" /> {t.calendar.unavailable}
        </span>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-500 mb-1.5">
        {WEEKDAYS_BY_LANG[lang].map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((c, idx) => {
          if (!c.day || !c.iso) return <div key={`empty-${idx}`} className="h-10" />;

          const entry = statusMap.get(c.iso);
          const status = entry?.status || 'available';
          const isPast = c.iso < todayIso;
          const isSelected =
            Boolean(selectedStart && selectedEnd && c.iso >= selectedStart && c.iso <= selectedEnd) ||
            (selectedStart && !selectedEnd && c.iso === selectedStart);

          let styleClass = 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100';
          if (status === 'booked') {
            styleClass = 'bg-red-100 text-red-900 border-red-300';
          } else if (status === 'pending') {
            styleClass = 'bg-amber-100 text-amber-900 border-amber-300';
          } else if (status === 'unavailable' || isPast) {
            styleClass = 'bg-slate-200/80 text-slate-600 border-slate-300';
          }

          return (
            <button
              key={c.iso}
              type="button"
              disabled={!interactive || isPast || status === 'booked'}
              onClick={() => interactive && onDateClick?.(c.iso!, status)}
              title={entry?.note || status}
              className={`h-10 rounded-lg border text-sm font-bold transition-transform ${styleClass} ${
                isSelected ? 'ring-2 ring-emerald-700 ring-offset-1 scale-[1.02]' : ''
              } ${interactive && !isPast && status !== 'booked' ? 'cursor-pointer active:scale-95' : 'cursor-default'}`}
            >
              {c.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
