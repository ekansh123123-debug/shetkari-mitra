import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle,
  FilePdf,
  PlayCircle,
  Star,
  XCircle,
} from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch, uploadPhoto } from '../lib/api';
import { AvailabilityCalendar, type AvailabilityEntry } from '../components/AvailabilityCalendar';
import { downloadBookingReceiptPdf } from '../lib/receiptPdf';
import { INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../data/maharashtraLocations';

export function WorkerDashboard() {
  const { t, skillLabel } = useLanguage();
  const { user, workerProfile, refreshMe } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'requests' | 'calendar' | 'earnings' | 'profile' | 'reviews'>('requests');
  const [bookings, setBookings] = useState<any[]>([]);
  const [availability, setAvailability] = useState<AvailabilityEntry[]>([]);
  const [earnings, setEarnings] = useState<{ totalEarned: number; pendingAmount: number; jobs: any[] }>({
    totalEarned: 0,
    pendingAmount: 0,
    jobs: [],
  });
  const [skills, setSkills] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);

  // Range availability block
  const today = new Date().toISOString().slice(0, 10);
  const [blockStart, setBlockStart] = useState(today);
  const [blockEnd, setBlockEnd] = useState(today);
  const [blockNote, setBlockNote] = useState('');

  // Worker profile edit state
  const [wName, setWName] = useState('');
  const [wPhoto, setWPhoto] = useState('');
  const [wVillage, setWVillage] = useState('');
  const [wCurrentLoc, setWCurrentLoc] = useState('');
  const [wTaluka, setWTaluka] = useState('');
  const [wDistrict, setWDistrict] = useState('');
  const [wState, setWState] = useState('Maharashtra');
  const [wExp, setWExp] = useState('1');
  const [wDailyWage, setWDailyWage] = useState('500');
  const [wHourlyWage, setWHourlyWage] = useState('');
  const [wHours, setWHours] = useState('8');
  const [wTransport, setWTransport] = useState('100');
  const [wMaxDist, setWMaxDist] = useState('25');
  const [wBio, setWBio] = useState('');
  const [wEmergency, setWEmergency] = useState('');
  const [wShowMobile, setWShowMobile] = useState(true);
  const [wWhatsapp, setWWhatsapp] = useState(true);
  const [wSelectedSkills, setWSelectedSkills] = useState<number[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [bData, avData, earnData, skData] = await Promise.all([
        apiFetch('/api/bookings'),
        apiFetch('/api/workers/me/availability'),
        apiFetch('/api/workers/me/earnings'),
        apiFetch('/api/skills'),
      ]);
      setBookings(bData.bookings || []);
      setAvailability(avData.availability || []);
      setEarnings(earnData);
      setSkills(skData.skills || []);
      if (workerProfile?.id) {
        apiFetch(`/api/workers/${workerProfile.id}`)
          .then((d) => setReviews(d.reviews || []))
          .catch(() => {});
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  }, [workerProfile?.id, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (user && workerProfile) {
      setWName(user.full_name || '');
      setWPhoto(user.profile_photo_url || '');
      setWVillage(workerProfile.village || '');
      setWCurrentLoc(workerProfile.current_location || '');
      setWTaluka(workerProfile.taluka || '');
      setWDistrict(workerProfile.district || MAHARASHTRA_DISTRICTS[0].name);
      setWState(workerProfile.state || 'Maharashtra');
      setWExp(String(workerProfile.experience_years ?? 1));
      setWDailyWage(String(workerProfile.daily_wage ?? 500));
      setWHourlyWage(workerProfile.hourly_wage ? String(workerProfile.hourly_wage) : '');
      setWHours(String(workerProfile.working_hours_per_day ?? 8));
      setWTransport(String(workerProfile.transport_charge ?? 100));
      setWMaxDist(String(workerProfile.max_travel_distance_km ?? 25));
      setWBio(workerProfile.bio || '');
      setWEmergency(workerProfile.emergency_contact || '');
      setWShowMobile(Boolean(workerProfile.privacy_show_mobile));
      setWWhatsapp(Boolean(workerProfile.whatsapp_consent));
      setWSelectedSkills((workerProfile.skills || []).map((s: any) => s.id));
    }
  }, [user, workerProfile]);

  const handleBookingAction = async (bookingId: number, action: 'accept' | 'reject' | 'start' | 'complete') => {
    try {
      await apiFetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      });
      showToast(t.common.savedSuccess, 'success');
      await loadData();
      await refreshMe();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCalendarDateClick = async (dateIso: string, currentStatus: AvailabilityEntry['status']) => {
    const nextStatus = currentStatus === 'unavailable' ? 'available' : 'unavailable';
    try {
      await apiFetch('/api/workers/me/availability', {
        method: 'PUT',
        body: JSON.stringify({ dates: [dateIso], status: nextStatus, note: nextStatus === 'unavailable' ? 'Personal block' : '' }),
      });
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleBlockRange = async (status: 'unavailable' | 'available') => {
    try {
      await apiFetch('/api/workers/me/availability', {
        method: 'PUT',
        body: JSON.stringify({ startDate: blockStart, endDate: blockEnd, status, note: blockNote }),
      });
      showToast(t.common.savedSuccess, 'success');
      setBlockNote('');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveWorkerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const dObj = MAHARASHTRA_DISTRICTS.find((d) => d.name === wDistrict);
    try {
      await apiFetch('/api/workers/me/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: wName,
          profile_photo_url: wPhoto,
          village: wVillage,
          current_location: wCurrentLoc,
          taluka: wTaluka,
          district: wDistrict,
          state: wState,
          latitude: dObj?.lat,
          longitude: dObj?.lng,
          experience_years: Number(wExp) || 1,
          daily_wage: Number(wDailyWage) || 500,
          hourly_wage: wHourlyWage ? Number(wHourlyWage) : null,
          working_hours_per_day: Number(wHours) || 8,
          transport_charge: Number(wTransport) || 0,
          max_travel_distance_km: Number(wMaxDist) || 25,
          bio: wBio,
          emergency_contact: wEmergency,
          privacy_show_mobile: wShowMobile,
          whatsapp_consent: wWhatsapp,
          skill_ids: wSelectedSkills,
        }),
      });
      await refreshMe();
      showToast(t.common.savedSuccess, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const upcomingCount = bookings.filter((b) => ['accepted', 'confirmed', 'in_progress'].includes(b.status)).length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.workerDash.title}</h1>
        <p className="text-sm text-slate-600">{t.workerDash.subtitle}</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="text-xs font-bold text-amber-900">{t.workerDash.kpiPending}</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-950">{pendingCount}</div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="text-xs font-bold text-emerald-900">{t.workerDash.kpiUpcoming}</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-950">{upcomingCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-bold text-slate-500">{t.workerDash.kpiCompleted}</div>
          <div className="mt-1 text-2xl font-extrabold text-sky-800">{completedCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-bold text-slate-500">{t.workerDash.kpiEarnings}</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-800">₹{earnings.totalEarned.toLocaleString('en-IN')}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-bold text-slate-500">{t.workerDash.kpiRating}</div>
          <div className="mt-1 flex items-center gap-1 text-2xl font-extrabold text-amber-600">
            <Star size={22} weight="fill" />
            <span>{Number(workerProfile?.rating_avg || 0).toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ['requests', t.workerDash.tabRequests],
            ['calendar', t.workerDash.tabCalendar],
            ['earnings', t.workerDash.tabEarnings],
            ['profile', t.workerDash.tabProfile],
            ['reviews', t.workerDash.tabReviews],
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

      {tab === 'requests' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm font-semibold text-slate-600">
              {t.workerDash.noRequests}
            </div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-extrabold">{b.booking_code}</span>
                      <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                        {(t.booking.status as Record<string, string>)[b.status] || b.status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                      {b.farmer_name} — {b.work_type_label}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {b.start_date} → {b.end_date} ({b.num_days} {t.common.days}, {b.num_workers} worker) • {b.work_location}
                    </p>
                    {b.instructions && <p className="mt-1 text-xs text-slate-700 bg-slate-50 rounded-lg px-3 py-1.5">{b.instructions}</p>}
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-emerald-800">₹{b.total_amount.toLocaleString('en-IN')}</div>
                    <div className="text-xs font-semibold text-slate-500">{String(b.payment_method).toUpperCase()}</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  {b.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleBookingAction(b.id, 'accept')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                      >
                        <CheckCircle size={16} weight="fill" /> {t.workerDash.acceptBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBookingAction(b.id, 'reject')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                      >
                        <XCircle size={16} weight="fill" /> {t.workerDash.rejectBtn}
                      </button>
                    </>
                  )}
                  {b.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleBookingAction(b.id, 'start')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800"
                    >
                      <PlayCircle size={16} weight="fill" /> {t.workerDash.startWorkBtn}
                    </button>
                  )}
                  {['confirmed', 'in_progress'].includes(b.status) && (
                    <button
                      type="button"
                      onClick={() => handleBookingAction(b.id, 'complete')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle size={16} weight="fill" /> {t.workerDash.completeWorkBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => downloadBookingReceiptPdf(b)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <FilePdf size={16} className="text-red-600" /> {t.farmerDash.downloadReceipt}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <AvailabilityCalendar entries={availability} interactive onDateClick={handleCalendarDateClick} />
          </div>
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 self-start">
            <h2 className="text-base font-extrabold text-slate-900">{t.calendar.title}</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{t.calendar.workerHint}</p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">{t.booking.startDate}</label>
                <input type="date" min={today} value={blockStart} onChange={(e) => setBlockStart(e.target.value)} className="sm-input w-full" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">{t.booking.endDate}</label>
                <input type="date" min={blockStart} value={blockEnd} onChange={(e) => setBlockEnd(e.target.value)} className="sm-input w-full" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.calendar.leaveNotePlaceholder}</label>
              <input type="text" value={blockNote} onChange={(e) => setBlockNote(e.target.value)} className="sm-input w-full" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleBlockRange('unavailable')}
                className="rounded-xl bg-slate-700 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                {t.calendar.markUnavailable}
              </button>
              <button
                type="button"
                onClick={() => handleBlockRange('available')}
                className="rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                {t.calendar.markAvailable}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'earnings' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
              <div className="text-xs font-bold text-emerald-800">{t.workerDash.totalEarned}</div>
              <div className="text-2xl font-extrabold text-emerald-950">₹{earnings.totalEarned.toLocaleString('en-IN')}</div>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <div className="text-xs font-bold text-amber-800">{t.workerDash.pendingEarnings}</div>
              <div className="text-2xl font-extrabold text-amber-950">₹{earnings.pendingAmount.toLocaleString('en-IN')}</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-4">{t.booking.bookingId}</th>
                  <th className="py-2 pr-4">{t.booking.farmerName}</th>
                  <th className="py-2 pr-4">{t.booking.workType}</th>
                  <th className="py-2 pr-4">{t.booking.startDate}</th>
                  <th className="py-2 text-right">{t.booking.totalEstimated}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {earnings.jobs.map((j) => (
                  <tr key={j.id}>
                    <td className="py-2.5 pr-4 font-bold">{j.booking_code}</td>
                    <td className="py-2.5 pr-4">{j.farmer_name}</td>
                    <td className="py-2.5 pr-4">{j.work_type_label}</td>
                    <td className="py-2.5 pr-4">
                      {j.start_date} → {j.end_date}
                    </td>
                    <td className="py-2.5 text-right font-extrabold text-emerald-800">₹{j.total_amount.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveWorkerProfile} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 max-w-3xl">
          <div className="flex items-center gap-4">
            {wPhoto && <img src={wPhoto} alt={wName} className="h-16 w-16 rounded-2xl object-cover border" />}
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">{t.auth.photoOptional}</label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setWPhoto(await uploadPhoto(f));
                }}
                className="text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.fullName}</label>
              <input type="text" required value={wName} onChange={(e) => setWName(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.village}</label>
              <input type="text" required value={wVillage} onChange={(e) => setWVillage(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.currentLocation}</label>
              <input type="text" value={wCurrentLoc} onChange={(e) => setWCurrentLoc(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.taluka}</label>
              <input type="text" value={wTaluka} onChange={(e) => setWTaluka(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.district}</label>
              <select value={wDistrict} onChange={(e) => setWDistrict(e.target.value)} className="sm-input w-full">
                {MAHARASHTRA_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.state}</label>
              <select value={wState} onChange={(e) => setWState(e.target.value)} className="sm-input w-full">
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.dailyWage}</label>
              <input type="number" min={100} required value={wDailyWage} onChange={(e) => setWDailyWage(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.hourlyWageOptional}</label>
              <input type="number" min={0} value={wHourlyWage} onChange={(e) => setWHourlyWage(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.workingHours}</label>
              <input type="number" min={1} max={16} required value={wHours} onChange={(e) => setWHours(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.transportCharge}</label>
              <input type="number" min={0} required value={wTransport} onChange={(e) => setWTransport(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.experienceYears}</label>
              <input type="number" min={0} required value={wExp} onChange={(e) => setWExp(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.auth.maxDistance}</label>
              <input type="number" min={1} required value={wMaxDist} onChange={(e) => setWMaxDist(e.target.value)} className="sm-input w-full" />
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-slate-800 mb-2">{t.auth.selectSkills}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {skills.map((s) => {
                const active = wSelectedSkills.includes(s.id);
                return (
                  <label
                    key={s.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                      active ? 'border-emerald-700 bg-emerald-50 text-emerald-950' : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        setWSelectedSkills((prev) => (prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]))
                      }
                      className="accent-emerald-700"
                    />
                    <span>{skillLabel(s)}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t.auth.bioAbout}</label>
            <textarea rows={3} value={wBio} onChange={(e) => setWBio(e.target.value)} className="sm-input w-full py-2" />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">{t.workers.emergencyContact}</label>
            <input type="text" value={wEmergency} onChange={(e) => setWEmergency(e.target.value)} className="sm-input w-full" />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={wShowMobile} onChange={(e) => setWShowMobile(e.target.checked)} className="h-4 w-4 accent-emerald-700" />
              <span>{t.workerDash.privacyShowMobile}</span>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={wWhatsapp} onChange={(e) => setWWhatsapp(e.target.checked)} className="h-4 w-4 accent-emerald-700" />
              <span>{t.workerDash.whatsappConsent}</span>
            </label>
          </div>

          <button type="submit" className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-800">
            {t.workerDash.saveWorkerProfile}
          </button>
        </form>
      )}

      {tab === 'reviews' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500">{t.workers.noReviews}</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{r.farmer_name}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-lg">
                    <Star size={14} weight="fill" className="text-amber-500" /> {r.rating}/5
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-700">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
