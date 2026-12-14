import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  MagnifyingGlass,
  PhoneCall,
  Plant,
  ShieldCheck,
  Tractor,
  UsersThree,
} from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { WorkerCard, type WorkerCardData } from '../components/WorkerCard';
import { WeatherWidget } from '../components/WeatherWidget';

export function HomePage() {
  const { t, skillLabel } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [skills, setSkills] = useState<any[]>([]);
  const [workers, setWorkers] = useState<WorkerCardData[]>([]);
  const [searchQ, setSearchQ] = useState('');
  const [skillId, setSkillId] = useState('');
  const [workDate, setWorkDate] = useState('');

  useEffect(() => {
    apiFetch('/api/skills').then((d) => setSkills(d.skills || [])).catch(() => {});
    apiFetch('/api/workers?sort=rating_desc')
      .then((d) => setWorkers((d.workers || []).slice(0, 6)))
      .catch(() => {});
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set('q', searchQ.trim());
    if (skillId) params.set('skillId', skillId);
    if (workDate) {
      params.set('startDate', workDate);
      params.set('endDate', workDate);
    }
    navigate(`/workers?${params.toString()}`);
  };

  return (
    <div className="space-y-10 pb-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-emerald-200 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-950/50 border border-emerald-400/30 px-3.5 py-1.5 text-xs font-bold text-emerald-100">
                <Plant size={16} weight="fill" />
                <span>{t.tagline}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
                {t.home.heroTitle}
              </h1>
              <p className="max-w-2xl text-base sm:text-lg text-emerald-50/90 leading-relaxed">
                {t.home.heroSubtitle}
              </p>

              {/* Quick Search Bar */}
              <search>
                <form
                  onSubmit={handleQuickSearch}
                  className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 rounded-2xl bg-white p-3 text-slate-900 shadow-xl"
                >
                  <div className="sm:col-span-5">
                    <label htmlFor="hero-search" className="visually-hidden">
                      {t.workers.searchLabel}
                    </label>
                    <input
                      id="hero-search"
                      type="search"
                      value={searchQ}
                      onChange={(e) => setSearchQ(e.target.value)}
                      placeholder={t.home.searchPlaceholder}
                      className="sm-input w-full border-slate-200"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="hero-skill" className="visually-hidden">
                      {t.home.selectWork}
                    </label>
                    <select
                      id="hero-skill"
                      value={skillId}
                      onChange={(e) => setSkillId(e.target.value)}
                      className="sm-input w-full border-slate-200"
                    >
                      <option value="">{t.home.selectWork}</option>
                      {skills.map((s) => (
                        <option key={s.id} value={s.id}>
                          {skillLabel(s)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="hero-date" className="visually-hidden">
                      {t.home.selectDate}
                    </label>
                    <input
                      id="hero-date"
                      type="date"
                      value={workDate}
                      onChange={(e) => setWorkDate(e.target.value)}
                      className="sm-input w-full border-slate-200 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-extrabold text-white hover:bg-emerald-800 active:scale-[0.98]"
                    >
                      <MagnifyingGlass size={18} weight="bold" />
                      <span>{t.home.searchButton}</span>
                    </button>
                  </div>
                </form>
              </search>
            </div>

            {/* Role Quick Action Cards */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <Link
                to={user?.role === 'farmer' ? '/farmer' : '/register?role=farmer'}
                className="group flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-emerald-800 shadow-sm">
                  <Tractor size={30} weight="fill" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-extrabold text-white">{t.home.iamFarmer}</div>
                  <p className="text-xs sm:text-sm text-emerald-100 leading-snug">{t.home.iamFarmerSub}</p>
                </div>
                <ArrowRight size={22} className="shrink-0 text-emerald-200 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                to={user?.role === 'worker' ? '/worker' : '/register?role=worker'}
                className="group flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-300 text-emerald-950 shadow-sm">
                  <UsersThree size={30} weight="fill" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-extrabold text-white">{t.home.iamWorker}</div>
                  <p className="text-xs sm:text-sm text-emerald-100 leading-snug">{t.home.iamWorkerSub}</p>
                </div>
                <ArrowRight size={22} className="shrink-0 text-emerald-200 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
        {/* Demo Data Notice */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm text-amber-950">
          <span className="font-semibold">{t.home.demoBanner}</span>
          {!user && (
            <Link
              to="/login"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              {t.nav.login} / Demo
            </Link>
          )}
        </div>

        {/* Weather Widget */}
        <WeatherWidget />

        {/* Featured Workers */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.home.featuredWorkers}</h2>
            <Link
              to="/workers"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
            >
              <span>{t.home.viewAllWorkers}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {workers.map((w) => (
              <WorkerCard key={w.id} worker={w} />
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-6">{t.home.howItWorks}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-5 space-y-2">
              <MagnifyingGlass size={32} weight="duotone" className="text-emerald-700" />
              <h3 className="text-base font-extrabold text-slate-900">{t.home.step1Title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{t.home.step1Desc}</p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-5 space-y-2">
              <CalendarCheck size={32} weight="duotone" className="text-emerald-700" />
              <h3 className="text-base font-extrabold text-slate-900">{t.home.step2Title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{t.home.step2Desc}</p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-5 space-y-2">
              <ShieldCheck size={32} weight="duotone" className="text-emerald-700" />
              <h3 className="text-base font-extrabold text-slate-900">{t.home.step3Title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{t.home.step3Desc}</p>
            </div>
          </div>
        </section>

        {/* Emergency Support Banner */}
        <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl bg-emerald-900 p-6 text-white">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-700">
              <PhoneCall size={26} weight="fill" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">{t.home.emergencyTitle}</h2>
              <p className="text-sm text-emerald-100">{t.home.emergencySub}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="tel:18001801551"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-emerald-900 hover:bg-emerald-50"
            >
              1800-180-1551
            </a>
            <Link
              to="/help"
              className="rounded-xl border border-emerald-300/40 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              {t.nav.help}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
