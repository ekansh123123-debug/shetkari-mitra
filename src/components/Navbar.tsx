import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  Globe,
  List,
  Plant,
  SignIn,
  SignOut,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { LANGUAGE_LABELS, type Language } from '../i18n/translations';
import { apiFetch } from '../lib/api';

export function Navbar() {
  const { lang, setLang, t, localizedField } = useLanguage();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    if (!user) return;
    try {
      const data = await apiFetch('/api/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // ignore transient errors
    }
  };

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 20000);
    return () => clearInterval(timer);
  }, [user]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  const handleMarkAllRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'PATCH' });
    loadNotifications();
  };

  const handleMarkOneRead = async (id: number) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    loadNotifications();
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'worker' ? '/worker' : user?.role === 'farmer' ? '/farmer' : null;
  const dashboardLabel =
    user?.role === 'admin'
      ? t.nav.adminDashboard
      : user?.role === 'worker'
        ? t.nav.workerDashboard
        : t.nav.farmerDashboard;

  const navLinkClass = (path: string) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
      location.pathname === path
        ? 'bg-emerald-100 text-emerald-900'
        : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <Plant size={24} weight="fill" />
          </span>
          <div className="leading-tight">
            <span className="block text-base sm:text-lg font-extrabold text-emerald-900">{t.brandName}</span>
            <span className="hidden md:block text-[11px] font-medium text-emerald-700">{t.tagline}</span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          <Link to="/" className={navLinkClass('/')}>
            {t.nav.home}
          </Link>
          <Link to="/workers" className={navLinkClass('/workers')}>
            {t.nav.findWorkers}
          </Link>
          {dashboardPath && (
            <Link to={dashboardPath} className={navLinkClass(dashboardPath)}>
              {dashboardLabel}
            </Link>
          )}
          <Link to="/help" className={navLinkClass('/help')}>
            {t.nav.help}
          </Link>
        </nav>

        {/* Right controls: Language switcher + Notifications + Auth */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-emerald-200 bg-emerald-50/60 p-1" role="group" aria-label="Language switcher">
            <Globe size={16} className="ml-1.5 mr-1 hidden sm:block text-emerald-700" />
            {(['mr', 'hi', 'en'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-lg px-2 py-1 text-xs font-bold transition-colors ${
                  lang === code
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>

          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={t.nav.notifications}
                className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <Bell size={20} weight={unreadCount > 0 ? 'fill' : 'regular'} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                    <span className="font-bold text-slate-900 text-sm">{t.nav.notifications}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        <Check size={14} /> {t.nav.markAllRead}
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-sm text-slate-500">{t.nav.noNotifications}</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleMarkOneRead(n.id)}
                          className={`w-full text-left rounded-xl border p-2.5 transition-colors ${
                            n.is_read
                              ? 'border-slate-100 bg-slate-50/50 text-slate-600'
                              : 'border-emerald-200 bg-emerald-50/70 text-slate-900'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold">{localizedField(n, 'title')}</span>
                            {!n.is_read && <span className="h-2 w-2 rounded-full bg-emerald-600 shrink-0" />}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed">{localizedField(n, 'message')}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="hidden lg:flex items-center gap-2">
              <Link
                to={dashboardPath || '/'}
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-100"
              >
                <UserCircle size={20} weight="fill" className="text-emerald-700" />
                <span className="max-w-[130px] truncate">{user.full_name.split('(')[0].trim()}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200"
              >
                <SignOut size={18} />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-700 px-3.5 text-sm font-bold text-emerald-800 hover:bg-emerald-50 whitespace-nowrap"
              >
                <SignIn size={18} />
                <span>{t.nav.login}</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex h-10 items-center rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                {t.nav.register}
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
          >
            {mobileOpen ? <X size={22} /> : <List size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 space-y-2 lg:hidden">
          <Link to="/" className="block rounded-xl px-4 py-3 font-semibold text-slate-800 hover:bg-emerald-50">
            {t.nav.home}
          </Link>
          <Link to="/workers" className="block rounded-xl px-4 py-3 font-semibold text-slate-800 hover:bg-emerald-50">
            {t.nav.findWorkers}
          </Link>
          {dashboardPath && (
            <Link to={dashboardPath} className="block rounded-xl px-4 py-3 font-semibold text-emerald-900 bg-emerald-50">
              {dashboardLabel}
            </Link>
          )}
          <Link to="/help" className="block rounded-xl px-4 py-3 font-semibold text-slate-800 hover:bg-emerald-50">
            {t.nav.help}
          </Link>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3 font-bold text-red-700"
              >
                <SignOut size={18} /> {t.nav.logout}
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex w-full items-center justify-center rounded-xl border border-emerald-700 py-3 font-bold text-emerald-800"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  className="flex w-full items-center justify-center rounded-xl bg-emerald-700 py-3 font-bold text-white"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
