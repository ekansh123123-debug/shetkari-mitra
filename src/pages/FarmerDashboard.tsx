import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarX,
  CheckCircle,
  CurrencyInr,
  FilePdf,
  Heart,
  PencilSimple,
  Star,
  Trash,
} from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch, uploadPhoto } from '../lib/api';
import { downloadBookingReceiptPdf } from '../lib/receiptPdf';
import { ModalDialog } from '../components/ModalDialog';
import { WorkerCard } from '../components/WorkerCard';
import { INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../data/maharashtraLocations';

export function FarmerDashboard() {
  const { t } = useLanguage();
  const { user, farmerProfile, refreshMe } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'bookings' | 'favourites' | 'expenses' | 'profile'>('bookings');
  const [bookings, setBookings] = useState<any[]>([]);
  const [favourites, setFavourites] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<{ totalSpent: number; upcomingCommitted: number; breakdown: any[] }>({
    totalSpent: 0,
    upcomingCommitted: 0,
    breakdown: [],
  });
  const [loading, setLoading] = useState(true);

  // Modals
  const [cancelTarget, setCancelTarget] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [reschedTarget, setReschedTarget] = useState<any>(null);
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [reviewTarget, setReviewTarget] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [payTarget, setPayTarget] = useState<any>(null);
  const [payMethod, setPayMethod] = useState<'cash' | 'upi'>('cash');
  const [payStatus, setPayStatus] = useState<'pending' | 'partial' | 'paid'>('paid');
  const [upiRef, setUpiRef] = useState('');

  // Profile state
  const [pName, setPName] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pVillage, setPVillage] = useState('');
  const [pTaluka, setPTaluka] = useState('');
  const [pDistrict, setPDistrict] = useState('');
  const [pState, setPState] = useState('Maharashtra');
  const [pFarmSize, setPFarmSize] = useState('2');
  const [pCrops, setPCrops] = useState('');
  const [pEmergency, setPEmergency] = useState('');
  const [pShowMobile, setPShowMobile] = useState(true);
  const [pPhoto, setPPhoto] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bData, fData, eData] = await Promise.all([
        apiFetch('/api/bookings'),
        apiFetch('/api/farmers/me/favourites'),
        apiFetch('/api/farmers/me/expenses'),
      ]);
      setBookings(bData.bookings || []);
      setFavourites(fData.favourites || []);
      setExpenses(eData);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (user && farmerProfile) {
      setPName(user.full_name || '');
      setPEmail(user.email || '');
      setPPhoto(user.profile_photo_url || '');
      setPVillage(farmerProfile.village || '');
      setPTaluka(farmerProfile.taluka || '');
      setPDistrict(farmerProfile.district || MAHARASHTRA_DISTRICTS[0].name);
      setPState(farmerProfile.state || 'Maharashtra');
      setPFarmSize(String(farmerProfile.farm_size_acres ?? 2));
      setPCrops(farmerProfile.primary_crops || '');
      setPEmergency(farmerProfile.emergency_contact || '');
      setPShowMobile(Boolean(farmerProfile.privacy_show_mobile));
    }
  }, [user, farmerProfile]);

  const handleCancelConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    try {
      await apiFetch(`/api/bookings/${cancelTarget.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'cancel', reason: cancelReason }),
      });
      showToast(t.common.savedSuccess, 'success');
      setCancelTarget(null);
      setCancelReason('');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleRescheduleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedTarget) return;
    try {
      await apiFetch(`/api/bookings/${reschedTarget.id}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({ startDate: newStart, endDate: newEnd }),
      });
      showToast(t.common.savedSuccess, 'success');
      setReschedTarget(null);
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCompleteBooking = async (bookingId: number) => {
    try {
      await apiFetch(`/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'complete' }),
      });
      showToast(t.common.savedSuccess, 'success');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    try {
      await apiFetch(`/api/bookings/${reviewTarget.id}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      showToast(t.common.savedSuccess, 'success');
      setReviewTarget(null);
      setReviewComment('');
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handlePaymentUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    try {
      await apiFetch(`/api/bookings/${payTarget.id}/payment`, {
        method: 'PATCH',
        body: JSON.stringify({ method: payMethod, status: payStatus, upiReference: upiRef }),
      });
      showToast(t.common.savedSuccess, 'success');
      setPayTarget(null);
      loadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const dObj = MAHARASHTRA_DISTRICTS.find((d) => d.name === pDistrict);
    try {
      await apiFetch('/api/farmers/me/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: pName,
          email: pEmail,
          profile_photo_url: pPhoto,
          village: pVillage,
          taluka: pTaluka,
          district: pDistrict,
          state: pState,
          latitude: dObj?.lat,
          longitude: dObj?.lng,
          farm_size_acres: Number(pFarmSize) || 2,
          primary_crops: pCrops,
          emergency_contact: pEmergency,
          privacy_show_mobile: pShowMobile,
        }),
      });
      await refreshMe();
      showToast(t.common.savedSuccess, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const activeCount = bookings.filter((b) => ['pending', 'accepted', 'confirmed', 'in_progress'].includes(b.status)).length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;

  const statusBadge = (status: string) => {
    const label = (t.booking.status as Record<string, string>)[status] || status;
    const cls =
      status === 'confirmed' || status === 'accepted'
        ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
        : status === 'completed'
          ? 'bg-sky-100 text-sky-900 border-sky-200'
          : status === 'pending'
            ? 'bg-amber-100 text-amber-900 border-amber-200'
            : 'bg-red-100 text-red-900 border-red-200';
    return <span className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${cls}`}>{label}</span>;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.farmerDash.title}</h1>
          <p className="text-sm text-slate-600">{t.farmerDash.subtitle}</p>
        </div>
        <Link
          to="/workers"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-extrabold text-white hover:bg-emerald-800"
        >
          {t.farmerDash.findWorkerCta}
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">{t.farmerDash.kpiActive}</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-800">{activeCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">{t.farmerDash.kpiCompleted}</div>
          <div className="mt-1 text-2xl font-extrabold text-sky-800">{completedCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">{t.farmerDash.kpiExpenses}</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            ₹{(expenses.totalSpent + expenses.upcomingCommitted).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500">{t.farmerDash.kpiFavourites}</div>
          <div className="mt-1 text-2xl font-extrabold text-red-700">{favourites.length}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ['bookings', t.farmerDash.tabBookings],
            ['favourites', t.farmerDash.tabFavourites],
            ['expenses', t.farmerDash.tabExpenses],
            ['profile', t.farmerDash.tabProfile],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
              tab === key ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'bookings' && (
        <div className="space-y-4">
          {loading ? (
            <p className="text-sm font-semibold text-slate-500">{t.common.loading}</p>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
              <p className="font-bold text-slate-700">{t.farmerDash.noBookings}</p>
              <Link
                to="/workers"
                className="inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white"
              >
                {t.farmerDash.findWorkerCta}
              </Link>
            </div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-extrabold text-slate-800">
                        {b.booking_code}
                      </span>
                      {statusBadge(b.status)}
                      <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                        {String(b.payment_method || 'cash').toUpperCase()} —{' '}
                        {(t.booking.paymentStatus as Record<string, string>)[b.payment_status] || b.payment_status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                      <Link to={`/workers/${b.worker_id}`} className="hover:underline text-emerald-900">
                        {b.worker_name}
                      </Link>{' '}
                      — <span className="text-base font-semibold text-slate-700">{b.work_type_label}</span>
                    </h3>
                    <p className="text-sm text-slate-600">
                      {b.start_date} → {b.end_date} ({b.num_days} {t.common.days}, {b.num_workers} worker) • {b.work_location}
                    </p>
                    {b.worker_mobile && (
                      <p className="text-xs font-bold text-emerald-800 mt-1">Mobile: +91 {b.worker_mobile}</p>
                    )}
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-emerald-800">₹{b.total_amount.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-slate-500">
                      (₹{b.daily_wage_snapshot}/day + ₹{b.transport_charge_snapshot} travel)
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => downloadBookingReceiptPdf(b)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <FilePdf size={16} className="text-red-600" />
                    <span>{t.farmerDash.downloadReceipt}</span>
                  </button>

                  {['pending', 'accepted', 'confirmed'].includes(b.status) && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setReschedTarget(b);
                          setNewStart(b.start_date);
                          setNewEnd(b.end_date);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
                      >
                        <PencilSimple size={16} />
                        <span>{t.farmerDash.rescheduleBooking}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCancelTarget(b)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-800 hover:bg-red-100"
                      >
                        <CalendarX size={16} />
                        <span>{t.farmerDash.cancelBooking}</span>
                      </button>
                    </>
                  )}

                  {['confirmed', 'in_progress'].includes(b.status) && (
                    <button
                      type="button"
                      onClick={() => handleCompleteBooking(b.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle size={16} />
                      <span>{t.farmerDash.markCompleted}</span>
                    </button>
                  )}

                  {b.status !== 'rejected' && b.status !== 'cancelled' && b.payment_status !== 'paid' && (
                    <button
                      type="button"
                      onClick={() => {
                        setPayTarget(b);
                        setPayMethod(b.payment_method || 'cash');
                        setPayStatus('paid');
                        setUpiRef(b.upi_reference || '');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                    >
                      <CurrencyInr size={16} />
                      <span>{t.farmerDash.markPaid}</span>
                    </button>
                  )}

                  {b.status === 'completed' && !b.review_id && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget(b);
                        setReviewRating(5);
                        setReviewComment('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-600"
                    >
                      <Star size={16} weight="fill" />
                      <span>{t.farmerDash.submitReview}</span>
                    </button>
                  )}

                  {b.review_id && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                      <Star size={15} weight="fill" /> {b.review_rating}/5 — {b.review_comment}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'favourites' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {favourites.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm font-semibold text-slate-600">
              <Heart size={32} className="mx-auto mb-2 text-slate-400" />
              {t.workers.emptyTitle}
            </div>
          ) : (
            favourites.map((w) => (
              <WorkerCard
                key={w.id}
                worker={{ ...w, skills: w.skills || [], availability_status: 'available' }}
                isFavourite
                onToggleFavourite={async (wid) => {
                  await apiFetch(`/api/farmers/me/favourites/${wid}`, { method: 'POST' });
                  loadAll();
                }}
              />
            ))
          )}
        </div>
      )}

      {tab === 'expenses' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
              <div className="text-xs font-bold text-emerald-800">{t.farmerDash.kpiCompleted} / Paid</div>
              <div className="text-2xl font-extrabold text-emerald-950">₹{expenses.totalSpent.toLocaleString('en-IN')}</div>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <div className="text-xs font-bold text-amber-800">Upcoming / Committed</div>
              <div className="text-2xl font-extrabold text-amber-950">
                ₹{expenses.upcomingCommitted.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-4">{t.booking.bookingId}</th>
                  <th className="py-2 pr-4">{t.booking.workerName}</th>
                  <th className="py-2 pr-4">{t.booking.workType}</th>
                  <th className="py-2 pr-4">{t.booking.startDate}</th>
                  <th className="py-2 text-right">{t.booking.totalEstimated}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.breakdown.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 pr-4 font-bold">{row.booking_code}</td>
                    <td className="py-2.5 pr-4">{row.worker_name}</td>
                    <td className="py-2.5 pr-4">{row.work_type_label}</td>
                    <td className="py-2.5 pr-4">{String(row.start_date).slice(0, 10)}</td>
                    <td className="py-2.5 text-right font-extrabold text-emerald-800">
                      ₹{Number(row.total_amount).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 max-w-2xl">
          <div className="flex items-center gap-4">
            {pPhoto && <img src={pPhoto} alt={pName} className="h-16 w-16 rounded-2xl object-cover border" />}
            <div>
              <label htmlFor="fp-photo" className="block text-sm font-bold text-slate-800 mb-1">
                {t.auth.photoOptional}
              </label>
              <input
                id="fp-photo"
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await uploadPhoto(file);
                    setPPhoto(url);
                  }
                }}
                className="text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.fullName}</label>
              <input type="text" required value={pName} onChange={(e) => setPName(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.emailOptional}</label>
              <input type="email" value={pEmail} onChange={(e) => setPEmail(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.village}</label>
              <input type="text" required value={pVillage} onChange={(e) => setPVillage(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.taluka}</label>
              <input type="text" value={pTaluka} onChange={(e) => setPTaluka(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.district}</label>
              <select value={pDistrict} onChange={(e) => setPDistrict(e.target.value)} className="sm-input w-full">
                {MAHARASHTRA_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.auth.state}</label>
              <select value={pState} onChange={(e) => setPState(e.target.value)} className="sm-input w-full">
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.farmerDash.farmSize}</label>
              <input type="number" step="0.5" value={pFarmSize} onChange={(e) => setPFarmSize(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.farmerDash.primaryCrops}</label>
              <input type="text" value={pCrops} onChange={(e) => setPCrops(e.target.value)} className="sm-input w-full" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.workers.emergencyContact}</label>
              <input type="text" value={pEmergency} onChange={(e) => setPEmergency(e.target.value)} className="sm-input w-full" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={pShowMobile}
              onChange={(e) => setPShowMobile(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            <span>{t.farmerDash.showMobilePrivacy}</span>
          </label>

          <button type="submit" className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-800">
            {t.farmerDash.saveProfile}
          </button>
        </form>
      )}

      {/* Cancel Modal */}
      <ModalDialog open={Boolean(cancelTarget)} onClose={() => setCancelTarget(null)} title={t.farmerDash.cancelBooking}>
        <form onSubmit={handleCancelConfirm} className="space-y-4">
          <p className="text-sm text-slate-700">
            {cancelTarget?.booking_code} — {cancelTarget?.worker_name}
          </p>
          <textarea
            rows={2}
            placeholder={t.calendar.leaveNotePlaceholder}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            className="sm-input w-full py-2"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => setCancelTarget(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700"
            >
              {t.common.close}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
            >
              <Trash size={16} /> {t.farmerDash.cancelBooking}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Reschedule Modal */}
      <ModalDialog open={Boolean(reschedTarget)} onClose={() => setReschedTarget(null)} title={t.farmerDash.rescheduleBooking}>
        <form onSubmit={handleRescheduleConfirm} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">{t.booking.startDate}</label>
              <input type="date" required value={newStart} onChange={(e) => setNewStart(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.booking.endDate}</label>
              <input type="date" required min={newStart} value={newEnd} onChange={(e) => setNewEnd(e.target.value)} className="sm-input w-full" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReschedTarget(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold">
              {t.common.cancel}
            </button>
            <button type="submit" className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white">
              {t.common.save}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Payment Modal */}
      <ModalDialog open={Boolean(payTarget)} onClose={() => setPayTarget(null)} title={t.farmerDash.markPaid}>
        <form onSubmit={handlePaymentUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">{t.booking.paymentMethod}</label>
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as any)} className="sm-input w-full">
              <option value="cash">{t.booking.cash}</option>
              <option value="upi">{t.booking.upi}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Status</label>
            <select value={payStatus} onChange={(e) => setPayStatus(e.target.value as any)} className="sm-input w-full">
              <option value="paid">{t.booking.paymentStatus.paid}</option>
              <option value="partial">{t.booking.paymentStatus.partial}</option>
              <option value="pending">{t.booking.paymentStatus.pending}</option>
            </select>
          </div>
          {payMethod === 'upi' && (
            <div>
              <label className="block text-xs font-bold mb-1">UPI Reference</label>
              <input
                type="text"
                placeholder={t.farmerDash.upiRefPlaceholder}
                value={upiRef}
                onChange={(e) => setUpiRef(e.target.value)}
                className="sm-input w-full"
              />
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayTarget(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold">
              {t.common.cancel}
            </button>
            <button type="submit" className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white">
              {t.common.save}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Review Modal */}
      <ModalDialog open={Boolean(reviewTarget)} onClose={() => setReviewTarget(null)} title={t.farmerDash.submitReview}>
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <p className="text-sm font-bold text-slate-800 mb-2">{reviewTarget?.worker_name}</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                    star <= reviewRating ? 'border-amber-400 bg-amber-50 text-amber-500' : 'border-slate-200 text-slate-300'
                  }`}
                >
                  <Star size={24} weight="fill" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">{t.help.description}</label>
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="sm-input w-full py-2"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviewTarget(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold">
              {t.common.cancel}
            </button>
            <button type="submit" className="rounded-xl bg-emerald-700 px-5 py-2 text-sm font-bold text-white">
              {t.farmerDash.submitReview}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
