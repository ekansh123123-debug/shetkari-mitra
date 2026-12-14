import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Funnel, MapTrifold, SquaresFour, XCircle } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../lib/api';
import { WorkerCard, type WorkerCardData } from '../components/WorkerCard';
import { WorkersMap } from '../components/WorkersMap';
import { MAHARASHTRA_DISTRICTS } from '../data/maharashtraLocations';

export function WorkersPage() {
  const { t, skillLabel } = useLanguage();
  const { user, farmerProfile } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [skills, setSkills] = useState<any[]>([]);
  const [workers, setWorkers] = useState<WorkerCardData[]>([]);
  const [favIds, setFavIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Filter states initialized from query params
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [village, setVillage] = useState(searchParams.get('village') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [skillId, setSkillId] = useState(searchParams.get('skillId') || '');
  const [maxWage, setMaxWage] = useState(searchParams.get('maxWage') || '');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [minExp, setMinExp] = useState(searchParams.get('minExp') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verifiedOnly') === 'true');
  const [radiusKm, setRadiusKm] = useState(searchParams.get('radiusKm') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating_desc');

  const refLat = farmerProfile?.latitude || MAHARASHTRA_DISTRICTS.find((d) => d.name === district)?.lat || '';
  const refLng = farmerProfile?.longitude || MAHARASHTRA_DISTRICTS.find((d) => d.name === district)?.lng || '';

  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (village.trim()) params.set('village', village.trim());
      if (district) params.set('district', district);
      if (skillId) params.set('skillId', skillId);
      if (maxWage) params.set('maxWage', maxWage);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      if (minExp) params.set('minExp', minExp);
      if (minRating) params.set('minRating', minRating);
      if (verifiedOnly) params.set('verifiedOnly', 'true');
      if (radiusKm) params.set('radiusKm', radiusKm);
      if (refLat && refLng) {
        params.set('lat', String(refLat));
        params.set('lng', String(refLng));
      }
      params.set('sort', sort);

      const data = await apiFetch(`/api/workers?${params.toString()}`);
      setWorkers(data.workers || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [q, village, district, skillId, maxWage, startDate, endDate, minExp, minRating, verifiedOnly, radiusKm, refLat, refLng, sort, showToast]);

  useEffect(() => {
    apiFetch('/api/skills').then((d) => setSkills(d.skills || [])).catch(() => {});
  }, []);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  useEffect(() => {
    if (user?.role === 'farmer') {
      apiFetch('/api/farmers/me/favourites')
        .then((d) => setFavIds(new Set((d.favourites || []).map((f: any) => f.id))))
        .catch(() => {});
    }
  }, [user]);

  const handleToggleFavourite = async (workerId: number) => {
    if (!user || user.role !== 'farmer') {
      showToast(t.booking.loginToBook, 'info');
      return;
    }
    try {
      const res = await apiFetch<{ favourited: boolean }>(`/api/farmers/me/favourites/${workerId}`, {
        method: 'POST',
      });
      setFavIds((prev) => {
        const next = new Set(prev);
        if (res.favourited) next.add(workerId);
        else next.delete(workerId);
        return next;
      });
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const clearAll = () => {
    setQ('');
    setVillage('');
    setDistrict('');
    setSkillId('');
    setMaxWage('');
    setStartDate('');
    setEndDate('');
    setMinExp('');
    setMinRating('');
    setVerifiedOnly(false);
    setRadiusKm('');
    setSort('rating_desc');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.workers.pageTitle}</h1>
          <p className="mt-1 text-sm text-slate-600">{t.workers.pageSubtitle}</p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold ${
              viewMode === 'grid' ? 'bg-emerald-700 text-white' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SquaresFour size={18} />
            <span>{t.workers.listView}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold ${
              viewMode === 'map' ? 'bg-emerald-700 text-white' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <MapTrifold size={18} />
            <span>{t.workers.mapView}</span>
          </button>
        </div>
      </div>

      {/* Smart Filter Panel */}
      <search>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchWorkers();
          }}
          className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-900">
              <Funnel size={18} weight="fill" /> {t.workers.searchLabel}
            </span>
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-red-700"
            >
              <XCircle size={16} />
              <span>{t.workers.clearFilters}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="f-q" className="block text-xs font-bold text-slate-700 mb-1">
                {t.workers.searchLabel}
              </label>
              <input
                id="f-q"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.workers.searchPlaceholder}
                className="sm-input w-full"
              />
            </div>

            <div>
              <label htmlFor="f-village" className="block text-xs font-bold text-slate-700 mb-1">
                {t.workers.villageFilter}
              </label>
              <input
                id="f-village"
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="sm-input w-full"
              />
            </div>

            <div>
              <label htmlFor="f-district" className="block text-xs font-bold text-slate-700 mb-1">
                {t.workers.districtFilter}
              </label>
              <select
                id="f-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="sm-input w-full"
              >
                <option value="">{t.workers.allDistricts}</option>
                {MAHARASHTRA_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-skill" className="block text-xs font-bold text-slate-700 mb-1">
                {t.workers.workTypeFilter}
              </label>
              <select
                id="f-skill"
                value={skillId}
                onChange={(e) => setSkillId(e.target.value)}
                className="sm-input w-full"
              >
                <option value="">{t.workers.allWorks}</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {skillLabel(s)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-maxwage" className="block text-xs font-bold text-slate-700 mb-1">
                {t.workers.maxWageFilter}
              </label>
              <input
                id="f-maxwage"
                type="number"
                min={100}
                step={50}
                value={maxWage}
                onChange={(e) => setMaxWage(e.target.value)}
                placeholder="e.g. 600"
                className="sm-input w-full"
              />
            </div>

            <div>
              <label htmlFor="f-start" className="block text-xs font-bold text-slate-700 mb-1">
                {t.workers.startDateFilter}
              </label>
              <input
                id="f-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="sm-input w-full"
              />
            </div>

            <div>
              <label htmlFor="f-end" className="block text-xs font-bold text-slate-700 mb-1">
                {t.workers.endDateFilter}
              </label>
              <input
                id="f-end"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                className="sm-input w-full"
              />
            </div>

            <div>
              <label htmlFor="f-sort" className="block text-xs font-bold text-slate-700 mb-1">
                {t.workers.sortBy}
              </label>
              <select id="f-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="sm-input w-full">
                <option value="rating_desc">{t.workers.sortRating}</option>
                <option value="wage_asc">{t.workers.sortWageAsc}</option>
                <option value="nearest">{t.workers.sortNearest}</option>
                <option value="exp_desc">{t.workers.sortExp}</option>
                <option value="available_now">{t.workers.sortAvailableNow}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <div className="flex items-center gap-2">
              <label htmlFor="f-exp" className="text-xs font-bold text-slate-700">
                {t.workers.minExpFilter}:
              </label>
              <input
                id="f-exp"
                type="number"
                min={0}
                max={40}
                value={minExp}
                onChange={(e) => setMinExp(e.target.value)}
                className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="f-rating" className="text-xs font-bold text-slate-700">
                {t.workers.minRatingFilter}:
              </label>
              <select
                id="f-rating"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              >
                <option value="">Any</option>
                <option value="4">4★+</option>
                <option value="4.5">4.5★+</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="f-radius" className="text-xs font-bold text-slate-700">
                {t.workers.nearbyRadius}:
              </label>
              <select
                id="f-radius"
                value={radiusKm}
                onChange={(e) => setRadiusKm(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              >
                <option value="">Any</option>
                <option value="15">15 km</option>
                <option value="30">30 km</option>
                <option value="60">60 km</option>
                <option value="120">120 km</option>
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              <span>{t.workers.verifiedOnly}</span>
            </label>
          </div>
        </form>
      </search>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
          ))}
        </div>
      ) : workers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">{t.workers.emptyTitle}</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">{t.workers.emptyDesc}</p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-2 inline-flex items-center rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            {t.workers.clearFilters}
          </button>
        </div>
      ) : viewMode === 'map' ? (
        <WorkersMap
          workers={workers as any}
          centerLat={Number(refLat) || 18.52}
          centerLng={Number(refLng) || 74.55}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {workers.map((w) => (
            <WorkerCard
              key={w.id}
              worker={w}
              isFavourite={favIds.has(w.id)}
              onToggleFavourite={user?.role === 'farmer' ? handleToggleFavourite : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
