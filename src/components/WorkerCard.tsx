import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, MapPin, SealCheck, Star, User } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';

export interface WorkerCardData {
  id: number;
  full_name: string;
  profile_photo_url?: string;
  village: string;
  taluka?: string;
  district: string;
  daily_wage: number;
  working_hours_per_day: number;
  experience_years: number;
  rating_avg: number;
  rating_count: number;
  is_verified: boolean;
  is_demo?: boolean;
  availability_status: 'available' | 'booked' | 'pending' | 'unavailable';
  distance_km?: number | null;
  skills: Array<{ id: number; name_mr: string; name_hi: string; name_en: string }>;
}

interface WorkerCardProps {
  worker: WorkerCardData;
  isFavourite?: boolean;
  onToggleFavourite?: (workerId: number) => void;
}

export function WorkerCard({ worker, isFavourite = false, onToggleFavourite }: WorkerCardProps) {
  const { t, skillLabel } = useLanguage();

  const availBadge = (() => {
    switch (worker.availability_status) {
      case 'booked':
        return { text: t.calendar.booked, cls: 'bg-red-100 text-red-900 border-red-200' };
      case 'pending':
        return { text: t.calendar.pending, cls: 'bg-amber-100 text-amber-900 border-amber-200' };
      case 'unavailable':
        return { text: t.calendar.unavailable, cls: 'bg-slate-200 text-slate-700 border-slate-300' };
      default:
        return { text: t.calendar.available, cls: 'bg-emerald-100 text-emerald-900 border-emerald-200' };
    }
  })();

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {worker.profile_photo_url ? (
              <img
                src={worker.profile_photo_url}
                alt={worker.full_name}
                className="h-14 w-14 rounded-2xl object-cover border border-emerald-200 shrink-0"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                <User size={28} weight="fill" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="truncate text-base font-bold text-slate-900">{worker.full_name}</h3>
                {worker.is_verified && (
                  <span
                    title={t.workers.verifiedBadge}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800"
                  >
                    <SealCheck size={14} weight="fill" />
                    {t.workers.verifiedBadge}
                  </span>
                )}
              </div>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                <MapPin size={14} className="shrink-0 text-emerald-700" />
                <span className="truncate">
                  {worker.village}, {worker.district}
                </span>
              </p>
              {worker.distance_km !== null && worker.distance_km !== undefined && (
                <p className="text-xs font-semibold text-emerald-700">
                  ~{worker.distance_km} {t.workers.kmAway}
                </p>
              )}
            </div>
          </div>

          {onToggleFavourite && (
            <button
              type="button"
              onClick={() => onToggleFavourite(worker.id)}
              aria-label={isFavourite ? t.workers.removeFavourite : t.workers.addFavourite}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                isFavourite
                  ? 'border-red-200 bg-red-50 text-red-600'
                  : 'border-slate-200 bg-white text-slate-400 hover:text-red-500'
              }`}
            >
              <Heart size={20} weight={isFavourite ? 'fill' : 'regular'} />
            </button>
          )}
        </div>

        {/* Status + Rating + Demo tag */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold ${availBadge.cls}`}>
            {availBadge.text}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-900">
            <Star size={14} weight="fill" className="text-amber-500" />
            {worker.rating_avg > 0 ? worker.rating_avg.toFixed(1) : 'New'} ({worker.rating_count})
          </span>
          <span className="text-xs font-semibold text-slate-600">
            {worker.experience_years} {t.workers.yearsExp}
          </span>
          {worker.is_demo && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {t.workers.demoTag}
            </span>
          )}
        </div>

        {/* Skills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {worker.skills.slice(0, 4).map((skill) => (
            <span
              key={skill.id}
              className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 border border-emerald-200/70"
            >
              {skillLabel(skill)}
            </span>
          ))}
          {worker.skills.length > 4 && (
            <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
              +{worker.skills.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Footer: Wage + Hours + Actions */}
      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-xl font-extrabold text-emerald-800">
              ₹{worker.daily_wage.toLocaleString('en-IN')}
            </span>
            <span className="ml-1 text-xs font-medium text-slate-600">{t.workers.perDay}</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-600">
            <Clock size={15} className="text-emerald-700" />
            <span>
              {worker.working_hours_per_day} {t.workers.hoursPerDay}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link
            to={`/workers/${worker.id}`}
            className="flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-700 bg-white px-3 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
          >
            {t.workers.viewProfile}
          </Link>
          <Link
            to={`/workers/${worker.id}#book`}
            className="flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-700 px-3 text-sm font-bold text-white hover:bg-emerald-800"
          >
            {t.workers.bookNow}
          </Link>
        </div>
      </div>
    </article>
  );
}
