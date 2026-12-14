import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle,
  Prohibit,
  SealCheck,
  ShieldWarning,
} from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../lib/api';

export function AdminDashboard() {
  const { t, lang } = useLanguage();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'overview' | 'users' | 'bookings' | 'skills' | 'complaints' | 'settings'>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<{ farmers: any[]; workers: any[] }>({ farmers: [], workers: [] });
  const [bookings, setBookings] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({
    helpline: '1800-180-1551',
    supportPhone: '+91 98220 00100',
    supportEmail: 'help@shetkarimitra.in',
    weatherCity: 'Baramati, Maharashtra',
  });

  // Add skill form
  const [skEn, setSkEn] = useState('');
  const [skMr, setSkMr] = useState('');
  const [skHi, setSkHi] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [ov, us, bk, sk, cp, st] = await Promise.all([
        apiFetch('/api/admin/overview'),
        apiFetch('/api/admin/users'),
        apiFetch('/api/admin/bookings'),
        apiFetch('/api/admin/skills'),
        apiFetch('/api/admin/complaints'),
        apiFetch('/api/admin/settings'),
      ]);
      setOverview(ov);
      setUsers(us);
      setBookings(bk.bookings || []);
      setSkills(sk.skills || []);
      setComplaints(cp.complaints || []);
      if (st.config && Object.keys(st.config).length > 0) setConfig(st.config);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const toggleUserStatus = async (userId: number, currentStatus: string) => {
    const next = currentStatus === 'suspended' ? 'active' : 'suspended';
    await apiFetch(`/api/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    showToast(t.common.savedSuccess, 'success');
    loadAll();
  };

  const toggleWorkerVerify = async (workerId: number, currentVerified: boolean) => {
    await apiFetch(`/api/admin/workers/${workerId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ is_verified: !currentVerified }),
    });
    showToast(t.common.savedSuccess, 'success');
    loadAll();
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/skills', {
        method: 'POST',
        body: JSON.stringify({ name_en: skEn, name_mr: skMr, name_hi: skHi }),
      });
      setSkEn('');
      setSkMr('');
      setSkHi('');
      showToast(t.common.savedSuccess, 'success');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleSkill = async (skillId: number, isActive: boolean) => {
    await apiFetch(`/api/admin/skills/${skillId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: !isActive }),
    });
    loadAll();
  };

  const handleComplaintStatus = async (id: number, status: string, admin_notes?: string) => {
    await apiFetch(`/api/admin/complaints/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, admin_notes }),
    });
    showToast(t.common.savedSuccess, 'success');
    loadAll();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ config }),
    });
    showToast(t.common.savedSuccess, 'success');
  };

  const stats = overview?.stats || {};
  const maxSkillCount = Math.max(1, ...(overview?.bySkill || []).map((s: any) => s.count));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.adminDash.title}</h1>
        <p className="text-sm text-slate-600">{t.adminDash.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ['overview', t.adminDash.tabOverview],
            ['users', t.adminDash.tabUsers],
            ['bookings', t.adminDash.tabBookings],
            ['skills', t.adminDash.tabSkills],
            ['complaints', t.adminDash.tabComplaints],
            ['settings', t.adminDash.tabSettings],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
              tab === k ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl border bg-white p-4">
              <div className="text-xs font-bold text-slate-500">{t.adminDash.totalFarmers}</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">{stats.total_farmers ?? 0}</div>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="text-xs font-bold text-slate-500">{t.adminDash.totalWorkers}</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-800">{stats.total_workers ?? 0}</div>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="text-xs font-bold text-slate-500">{t.adminDash.verifiedWorkers}</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-700">{stats.verified_workers ?? 0}</div>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="text-xs font-bold text-slate-500">{t.adminDash.bookingVolume}</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-900">
                ₹{Number(stats.total_volume ?? 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="text-xs font-bold text-slate-500">{t.adminDash.totalBookings}</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">{stats.total_bookings ?? 0}</div>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="text-xs font-bold text-slate-500">{t.adminDash.completedBookings}</div>
              <div className="mt-1 text-2xl font-extrabold text-sky-700">{stats.completed_bookings ?? 0}</div>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="text-xs font-bold text-slate-500">{t.adminDash.cancelledBookings}</div>
              <div className="mt-1 text-2xl font-extrabold text-red-700">{stats.cancelled_bookings ?? 0}</div>
            </div>
            <div className="rounded-2xl border bg-white p-4">
              <div className="text-xs font-bold text-slate-500">{t.adminDash.openComplaints}</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-700">{stats.open_complaints ?? 0}</div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-extrabold text-slate-900 mb-4">{t.workers.workTypeFilter}</h2>
              <div className="space-y-3">
                {(overview?.bySkill || []).map((row: any) => {
                  const pct = Math.round((row.count / maxSkillCount) * 100);
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span>{lang === 'mr' ? row.label_mr : row.label}</span>
                        <span>
                          {row.count} bookings (₹{row.amount.toLocaleString('en-IN')})
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-extrabold text-slate-900 mb-4">{t.adminDash.tabBookings}</h2>
              <div className="space-y-3">
                {(overview?.byStatus || []).map((s: any) => {
                  const total = Math.max(1, Number(stats.total_bookings || 1));
                  const pct = Math.round((s.count / total) * 100);
                  return (
                    <div key={s.status} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span>{(t.booking.status as Record<string, string>)[s.status] || s.status}</span>
                        <span>
                          {s.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full bg-sky-600" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 overflow-x-auto">
            <h2 className="text-base font-extrabold text-slate-900 mb-3">
              {t.adminDash.totalWorkers} ({users.workers.length})
            </h2>
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Mobile</th>
                  <th className="py-2 pr-3">Location</th>
                  <th className="py-2 pr-3">Wage</th>
                  <th className="py-2 pr-3">Verified</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.workers.map((w) => (
                  <tr key={w.id}>
                    <td className="py-2.5 pr-3 font-bold">{w.full_name}</td>
                    <td className="py-2.5 pr-3">{w.mobile}</td>
                    <td className="py-2.5 pr-3">
                      {w.village}, {w.district}
                    </td>
                    <td className="py-2.5 pr-3 font-bold">₹{w.daily_wage}</td>
                    <td className="py-2.5 pr-3">
                      {w.is_verified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <SealCheck size={16} weight="fill" /> Verified
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Pending</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                          w.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {w.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleWorkerVerify(w.profile_id, w.is_verified)}
                        className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                      >
                        {w.is_verified ? t.adminDash.unverifyWorker : t.adminDash.verifyWorker}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(w.id, w.status)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        {w.status === 'suspended' ? t.adminDash.activateUser : t.adminDash.suspendUser}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 overflow-x-auto">
            <h2 className="text-base font-extrabold text-slate-900 mb-3">
              {t.adminDash.totalFarmers} ({users.farmers.length})
            </h2>
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Mobile</th>
                  <th className="py-2 pr-3">Location</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.farmers.map((f) => (
                  <tr key={f.id}>
                    <td className="py-2.5 pr-3 font-bold">{f.full_name}</td>
                    <td className="py-2.5 pr-3">{f.mobile}</td>
                    <td className="py-2.5 pr-3">
                      {f.village}, {f.district}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                          f.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {f.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(f.id, f.status)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        {f.status === 'suspended' ? t.adminDash.activateUser : t.adminDash.suspendUser}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2 pr-3">{t.booking.bookingId}</th>
                <th className="py-2 pr-3">{t.booking.farmerName}</th>
                <th className="py-2 pr-3">{t.booking.workerName}</th>
                <th className="py-2 pr-3">Dates</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Payment</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-2.5 pr-3 font-bold">{b.booking_code}</td>
                  <td className="py-2.5 pr-3">{b.farmer_name}</td>
                  <td className="py-2.5 pr-3">{b.worker_name}</td>
                  <td className="py-2.5 pr-3">
                    {b.start_date} → {b.end_date}
                  </td>
                  <td className="py-2.5 pr-3 font-semibold">{b.status}</td>
                  <td className="py-2.5 pr-3">
                    {String(b.payment_method).toUpperCase()} ({b.payment_status})
                  </td>
                  <td className="py-2.5 text-right font-extrabold text-emerald-800">₹{b.total_amount.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'skills' && (
        <div className="space-y-6">
          <form onSubmit={handleAddSkill} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">{t.adminDash.addSkillTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="English (e.g. Drip Irrigation)"
                value={skEn}
                onChange={(e) => setSkEn(e.target.value)}
                className="sm-input w-full"
              />
              <input
                type="text"
                required
                placeholder="मराठी (उदा. ठिबक सिंचन)"
                value={skMr}
                onChange={(e) => setSkMr(e.target.value)}
                className="sm-input w-full"
              />
              <input
                type="text"
                required
                placeholder="हिंदी (जैसे ड्रिप सिंचाई)"
                value={skHi}
                onChange={(e) => setSkHi(e.target.value)}
                className="sm-input w-full"
              />
            </div>
            <button type="submit" className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">
              {t.common.save}
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {skills.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
                <div>
                  <div className="font-bold text-slate-900">{s.name_mr}</div>
                  <div className="text-xs text-slate-600">
                    {s.name_hi} • {s.name_en}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSkill(s.id, s.is_active)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${
                    s.is_active ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {s.is_active ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldWarning size={20} className="text-amber-600" />
                  <span className="font-extrabold text-slate-900">{c.subject}</span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold">{c.category}</span>
                </div>
                <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">{c.status}</span>
              </div>
              <p className="text-sm text-slate-700">{c.description}</p>
              <p className="text-xs text-slate-500">
                Reporter: {c.reporter_name} ({c.reporter_role})
                {c.reported_user_name ? ` • Reported: ${c.reported_user_name}` : ''}
              </p>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleComplaintStatus(c.id, 'investigating')}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900"
                >
                  Investigating
                </button>
                <button
                  type="button"
                  onClick={() => handleComplaintStatus(c.id, 'resolved', 'Resolved by Admin')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <CheckCircle size={14} /> Resolve
                </button>
                <button
                  type="button"
                  onClick={() => handleComplaintStatus(c.id, 'dismissed')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
                >
                  <Prohibit size={14} /> Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 max-w-xl">
          <div>
            <label className="block text-xs font-bold mb-1">Kisan Helpline</label>
            <input
              type="text"
              value={config.helpline || ''}
              onChange={(e) => setConfig({ ...config, helpline: e.target.value })}
              className="sm-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Support Phone</label>
            <input
              type="text"
              value={config.supportPhone || ''}
              onChange={(e) => setConfig({ ...config, supportPhone: e.target.value })}
              className="sm-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Support Email</label>
            <input
              type="email"
              value={config.supportEmail || ''}
              onChange={(e) => setConfig({ ...config, supportEmail: e.target.value })}
              className="sm-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Default Weather City</label>
            <input
              type="text"
              value={config.weatherCity || ''}
              onChange={(e) => setConfig({ ...config, weatherCity: e.target.value })}
              className="sm-input w-full"
            />
          </div>
          <button type="submit" className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white">
            {t.adminDash.saveSettings}
          </button>
        </form>
      )}
    </div>
  );
}
