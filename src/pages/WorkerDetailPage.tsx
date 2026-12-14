import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle,
  Clock,
  Flag,
  MapPin,
  Phone,
  SealCheck,
  Star,
  Truck,
  User,
  WarningCircle,
  WhatsappLogo,
} from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../lib/api';
import { AvailabilityCalendar, type AvailabilityEntry } from '../components/AvailabilityCalendar';
import { WorkersMap } from '../components/WorkersMap';
import { ModalDialog } from '../components/ModalDialog';

export function WorkerDetailPage() {
  const { id } = useParams();
  const { t, skillLabel } = useLanguage();
  const { user, farmerProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [worker, setWorker] = useState<any>(null);
  const [availability, setAvailability] = useState<AvailabilityEntry[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking form state
  const today = new Date().toISOString().slice(0, 10);
  const [skillId, setSkillId] = useState('');
  const [workVillage, setWorkVillage] = useState('');
  const [workLocation, setWorkLocation] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [numWorkers, setNumWorkers] = useState(1);
  const [workingHours, setWorkingHours] = useState(8);
  const [additionalCharges, setAdditionalCharges] = useState(0);
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi'>('cash');

  // Live availability & wage estimate
  const [availCheck, setAvailCheck] = useState<{
    available: boolean;
    conflictingDates: string[];
    pendingDates: string[];
    estimate: any;
  } | null>(null);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Report modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubject, setReportSubject] = useState('');
  const [reportDesc, setReportDesc] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/workers/${id}`)
      .then((d) => {
        setWorker(d.worker);
        setAvailability(d.availability || []);
        setReviews(d.reviews || []);
        setWorkingHours(d.worker?.working_hours_per_day || 8);
        if (d.worker?.skills?.[0]) setSkillId(String(d.worker.skills[0].id));
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  useEffect(() => {
    if (farmerProfile && !workVillage) {
      setWorkVillage(farmerProfile.village || '');
      setWorkLocation(`${farmerProfile.village || ''}, ${farmerProfile.taluka || ''}`);
    }
  }, [farmerProfile, workVillage]);

  useEffect(() => {
    if (!worker || !startDate || !endDate || endDate < startDate) {
      setAvailCheck(null);
      return;
    }
    setCheckingAvail(true);
    apiFetch('/api/bookings/check-availability', {
      method: 'POST',
      body: JSON.stringify({
        workerId: worker.id,
        startDate,
        endDate,
        numWorkers,
        additionalCharges,
      }),
    })
      .then(setAvailCheck)
      .catch(() => setAvailCheck(null))
      .finally(() => setCheckingAvail(false));
  }, [worker, startDate, endDate, numWorkers, additionalCharges]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'farmer') {
      showToast(t.booking.onlyFarmersCanBook, 'error');
      return;
    }
    if (availCheck && !availCheck.available) {
      showToast(`${t.booking.datesConflict} ${availCheck.conflictingDates.join(', ')}`, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const selectedSkillObj = worker.skills?.find((s: any) => String(s.id) === String(skillId));
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          workerId: worker.id,
          skillId: skillId ? Number(skillId) : null,
          workTypeLabel: selectedSkillObj ? `${selectedSkillObj.name_mr} / ${selectedSkillObj.name_en}` : 'Farm Work',
          workLocation,
          workVillage,
          startDate,
          endDate,
          numWorkers,
          workingHoursPerDay: workingHours,
          additionalCharges,
          instructions,
          paymentMethod,
        }),
      });
      showToast(`${t.common.savedSuccess} (${res.booking.booking_code})`, 'success');
      navigate('/farmer');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/complaints', {
        method: 'POST',
        body: JSON.stringify({
          reportedUserId: worker.user_id,
          category: 'fake_profile',
          subject: reportSubject,
          description: reportDesc,
        }),
      });
      showToast(t.common.savedSuccess, 'success');
      setReportOpen(false);
      setReportSubject('');
      setReportDesc('');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-12 text-center font-bold text-slate-600">{t.common.loading}</div>;
  }
  if (!worker) {
    return <div className="mx-auto max-w-6xl px-4 py-12 text-center font-bold text-red-700">Worker not found</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left column: Worker Profile, Map, Calendar, Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {worker.profile_photo_url ? (
                <img
                  src={worker.profile_photo_url}
                  alt={worker.full_name}
                  className="h-24 w-24 rounded-2xl object-cover border-2 border-emerald-200 shrink-0"
                />
              ) : (
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                  <User size={44} weight="fill" />
                </div>
              )}

              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900">{worker.full_name}</h1>
                  {worker.is_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      <SealCheck size={16} weight="fill" /> {t.workers.verifiedBadge}
                    </span>
                  )}
                  {worker.is_demo && (
                    <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                      {t.workers.demoTag}
                    </span>
                  )}
                </div>

                <p className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <MapPin size={17} className="text-emerald-700 shrink-0" />
                  <span>
                    {worker.village}
                    {worker.taluka ? `, ${worker.taluka}` : ''}, {worker.district}, {worker.state}
                  </span>
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                    <Star size={17} weight="fill" className="text-amber-500" />
                    {worker.rating_avg > 0 ? worker.rating_avg.toFixed(1) : 'New'} ({worker.rating_count})
                  </span>
                  <span className="font-semibold text-slate-700">
                    {worker.experience_years} {t.workers.yearsExp}
                  </span>
                  <span className="font-semibold text-emerald-800">
                    {worker.completed_jobs_count} {t.farmerDash.kpiCompleted}
                  </span>
                </div>
              </div>
            </div>

            {worker.bio && <p className="mt-4 text-sm leading-relaxed text-slate-700 bg-slate-50 rounded-xl p-4">{worker.bio}</p>}

            {/* Key stats */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="text-xs font-semibold text-emerald-800">{t.booking.dailyWageLabel}</div>
                <div className="text-xl font-extrabold text-emerald-950">₹{worker.daily_wage}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-xs font-semibold text-slate-600">{t.booking.workingHours}</div>
                <div className="flex items-center gap-1 text-lg font-extrabold text-slate-900">
                  <Clock size={18} className="text-emerald-700" />
                  {worker.working_hours_per_day} {t.common.hours}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-xs font-semibold text-slate-600">{t.workers.travelCharge}</div>
                <div className="flex items-center gap-1 text-lg font-extrabold text-slate-900">
                  <Truck size={18} className="text-emerald-700" />₹{worker.transport_charge}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-xs font-semibold text-slate-600">{t.workers.maxTravel}</div>
                <div className="text-lg font-extrabold text-slate-900">{worker.max_travel_distance_km} km</div>
              </div>
            </div>

            {/* Skills */}
            <div className="mt-5">
              <h2 className="text-sm font-bold text-slate-800 mb-2">{t.workers.workTypeFilter}</h2>
              <div className="flex flex-wrap gap-2">
                {(worker.skills || []).map((s: any) => (
                  <span
                    key={s.id}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900"
                  >
                    {skillLabel(s)}
                  </span>
                ))}
              </div>
            </div>

            {/* Contact & Privacy */}
            <div className="mt-5 border-t border-slate-200 pt-4 space-y-3">
              <h2 className="text-sm font-bold text-slate-800">{t.workers.contactDetails}</h2>
              {worker.mobile ? (
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:${worker.mobile}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
                  >
                    <Phone size={18} weight="fill" />
                    <span>+91 {worker.mobile}</span>
                  </a>
                  {worker.whatsapp_consent && (
                    <a
                      href={`https://wa.me/91${worker.mobile}?text=${encodeURIComponent(
                        `नमस्कार ${worker.full_name}, शेतकरी मित्र वरून शेती कामासाठी संपर्क करत आहे.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                      <WhatsappLogo size={20} weight="fill" />
                      <span>{t.workers.whatsappBtn}</span>
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl px-3.5 py-2.5">
                  {t.workers.mobileHidden}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                {worker.emergency_contact && (
                  <span className="font-semibold text-slate-600">
                    {t.workers.emergencyContact}: {worker.emergency_contact}
                  </span>
                )}
                {user && (
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="inline-flex items-center gap-1 font-bold text-red-700 hover:underline"
                  >
                    <Flag size={15} /> {t.workers.reportProfile}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Availability Calendar */}
          <AvailabilityCalendar
            entries={availability}
            selectedStart={startDate}
            selectedEnd={endDate}
          />

          {/* Approximate Map */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">
              {worker.village}, {worker.district}
            </h2>
            <WorkersMap
              workers={[{ ...worker, availability_status: 'available' }]}
              centerLat={Number(worker.latitude)}
              centerLng={Number(worker.longitude)}
              heightClass="h-[260px]"
            />
          </div>

          {/* Reviews */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              {t.workers.reviewsTitle} ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">{t.workers.noReviews}</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900">
                        {r.farmer_name} ({r.farmer_village})
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                        <Star size={14} weight="fill" className="text-amber-500" /> {r.rating}/5
                      </span>
                    </div>
                    {r.comment && <p className="mt-1.5 text-sm text-slate-700">{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Booking Form + Automatic Wage Calculator */}
        <div id="book" className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border-2 border-emerald-200 bg-white p-6 shadow-md space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CalendarCheck size={24} weight="fill" className="text-emerald-700" />
              <h2 className="text-lg font-extrabold text-slate-900">{t.booking.formTitle}</h2>
            </div>

            {!user ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-3">
                <p className="text-sm font-semibold text-emerald-950">{t.booking.loginToBook}</p>
                <Link
                  to="/login"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800"
                >
                  {t.nav.login}
                </Link>
              </div>
            ) : user.role !== 'farmer' ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm font-semibold text-amber-900">
                {t.booking.onlyFarmersCanBook}
              </div>
            ) : null}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {user?.role === 'farmer' && (
                <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                  {t.booking.farmerName}: <strong className="text-slate-900">{user.full_name}</strong>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label htmlFor="bk-skill" className="text-xs font-bold text-slate-800">
                  {t.booking.workType} *
                </label>
                <select
                  id="bk-skill"
                  required
                  value={skillId}
                  onChange={(e) => setSkillId(e.target.value)}
                  className="sm-input w-full"
                >
                  {(worker.skills || []).map((s: any) => (
                    <option key={s.id} value={s.id}>
                      {skillLabel(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="bk-start" className="text-xs font-bold text-slate-800">
                    {t.booking.startDate} *
                  </label>
                  <input
                    id="bk-start"
                    type="date"
                    required
                    min={today}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      if (endDate < e.target.value) setEndDate(e.target.value);
                    }}
                    className="sm-input w-full"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="bk-end" className="text-xs font-bold text-slate-800">
                    {t.booking.endDate} *
                  </label>
                  <input
                    id="bk-end"
                    type="date"
                    required
                    min={startDate || today}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>
              </div>

              {/* Availability Status Feedback */}
              {checkingAvail ? (
                <div className="text-xs font-semibold text-slate-500">{t.booking.checkingAvail}</div>
              ) : availCheck ? (
                availCheck.available ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900">
                      <CheckCircle size={18} weight="fill" className="text-emerald-600 shrink-0" />
                      <span>{t.booking.datesAvailable}</span>
                    </div>
                    {availCheck.pendingDates.length > 0 && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                        {t.booking.datesPendingNote} ({availCheck.pendingDates.join(', ')})
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-900">
                    <WarningCircle size={18} weight="fill" className="text-red-600 shrink-0 mt-0.5" />
                    <span>
                      {t.booking.datesConflict} {availCheck.conflictingDates.join(', ')}
                    </span>
                  </div>
                )
              ) : null}

              <div className="grid grid-cols-3 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label htmlFor="bk-workers" className="text-xs font-bold text-slate-800">
                    {t.booking.numWorkers}
                  </label>
                  <input
                    id="bk-workers"
                    type="number"
                    min={1}
                    max={25}
                    value={numWorkers}
                    onChange={(e) => setNumWorkers(Math.max(1, Number(e.target.value) || 1))}
                    className="sm-input w-full"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="bk-hours" className="text-xs font-bold text-slate-800">
                    {t.booking.workingHours}
                  </label>
                  <input
                    id="bk-hours"
                    type="number"
                    min={1}
                    max={16}
                    value={workingHours}
                    onChange={(e) => setWorkingHours(Math.max(1, Number(e.target.value) || 8))}
                    className="sm-input w-full"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="bk-extra" className="text-xs font-bold text-slate-800">
                    {t.booking.additionalCharges}
                  </label>
                  <input
                    id="bk-extra"
                    type="number"
                    min={0}
                    value={additionalCharges}
                    onChange={(e) => setAdditionalCharges(Math.max(0, Number(e.target.value) || 0))}
                    className="sm-input w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="bk-village" className="text-xs font-bold text-slate-800">
                    {t.booking.workVillage} *
                  </label>
                  <input
                    id="bk-village"
                    type="text"
                    required
                    value={workVillage}
                    onChange={(e) => setWorkVillage(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="bk-loc" className="text-xs font-bold text-slate-800">
                    {t.booking.workLocation} *
                  </label>
                  <input
                    id="bk-loc"
                    type="text"
                    required
                    placeholder={t.booking.workLocationPlaceholder}
                    value={workLocation}
                    onChange={(e) => setWorkLocation(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="bk-inst" className="text-xs font-bold text-slate-800">
                  {t.booking.instructions}
                </label>
                <textarea
                  id="bk-inst"
                  rows={2}
                  placeholder={t.booking.instructionsPlaceholder}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="sm-input w-full py-2"
                />
              </div>

              {/* Payment option */}
              <fieldset>
                <legend className="text-xs font-bold text-slate-800 mb-1.5">{t.booking.paymentMethod}</legend>
                <div className="grid grid-cols-2 gap-2.5">
                  <label
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 text-sm font-bold ${
                      paymentMethod === 'cash'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash"
                      checked={paymentMethod === 'cash'}
                      onChange={() => setPaymentMethod('cash')}
                      className="accent-emerald-700"
                    />
                    <span>{t.booking.cash}</span>
                  </label>
                  <label
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 text-sm font-bold ${
                      paymentMethod === 'upi'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="accent-emerald-700"
                    />
                    <span>{t.booking.upi}</span>
                  </label>
                </div>
              </fieldset>

              {/* Transparent Wage Breakdown */}
              {availCheck?.estimate && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2 text-sm">
                  <h3 className="font-extrabold text-emerald-950">{t.booking.costBreakdown}</h3>
                  <div className="flex justify-between text-slate-700">
                    <span>
                      {t.booking.dailyWageLabel} × {availCheck.estimate.numDays} {t.common.days} ×{' '}
                      {availCheck.estimate.numWorkers}
                    </span>
                    <span className="font-bold">₹{availCheck.estimate.labourCost.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>{t.booking.transportCost}</span>
                    <span className="font-bold">₹{availCheck.estimate.transportCharge.toLocaleString('en-IN')}</span>
                  </div>
                  {availCheck.estimate.additionalCharges > 0 && (
                    <div className="flex justify-between text-slate-700">
                      <span>{t.booking.additionalCharges}</span>
                      <span className="font-bold">
                        ₹{availCheck.estimate.additionalCharges.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-emerald-200 pt-2 text-base font-extrabold text-emerald-950">
                    <span>{t.booking.totalEstimated}</span>
                    <span>₹{availCheck.estimate.totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || (user !== null && user.role !== 'farmer') || (availCheck !== null && !availCheck.available)}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-700 text-base font-extrabold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {submitting ? t.common.loading : t.booking.confirmBookingBtn}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Report Fake Profile Modal */}
      <ModalDialog open={reportOpen} onClose={() => setReportOpen(false)} title={t.workers.reportProfile}>
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="rep-subj" className="text-sm font-bold text-slate-800">
              {t.help.subject} *
            </label>
            <input
              id="rep-subj"
              type="text"
              required
              value={reportSubject}
              onChange={(e) => setReportSubject(e.target.value)}
              className="sm-input w-full"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="rep-desc" className="text-sm font-bold text-slate-800">
              {t.help.description} *
            </label>
            <textarea
              id="rep-desc"
              rows={3}
              required
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              className="sm-input w-full py-2"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white hover:bg-red-700"
            >
              {t.help.submitBtn}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
