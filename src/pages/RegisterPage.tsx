import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Camera, CheckSquare, Tractor, UsersThree } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch, uploadPhoto } from '../lib/api';
import { INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../data/maharashtraLocations';

const DAYS_LIST = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function RegisterPage() {
  const { lang, t, skillLabel } = useLanguage();
  const { setAuthData } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'worker' ? 'worker' : 'farmer';
  const [role, setRole] = useState<'farmer' | 'worker'>(initialRole);
  const [skills, setSkills] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Shared fields
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [village, setVillage] = useState('');
  const [taluka, setTaluka] = useState('');
  const [district, setDistrict] = useState(MAHARASHTRA_DISTRICTS[0].name);
  const [state, setState] = useState('Maharashtra');
  const [photoUrl, setPhotoUrl] = useState('');

  // Worker-specific fields
  const [currentLocation, setCurrentLocation] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [experienceYears, setExperienceYears] = useState('2');
  const [selectedSkills, setSelectedSkills] = useState<number[]>([]);
  const [dailyWage, setDailyWage] = useState('500');
  const [hourlyWage, setHourlyWage] = useState('');
  const [workingHours, setWorkingHours] = useState('8');
  const [availableDays, setAvailableDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [transportCharge, setTransportCharge] = useState('100');
  const [maxDistance, setMaxDistance] = useState('25');
  const [bio, setBio] = useState('');

  useEffect(() => {
    apiFetch('/api/skills').then((d) => setSkills(d.skills || [])).catch(() => {});
  }, []);

  const switchRole = (r: 'farmer' | 'worker') => {
    setRole(r);
    setSearchParams({ role: r });
    setError('');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPhoto(file);
      setPhotoUrl(url);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const toggleSkill = (id: number) => {
    setSelectedSkills((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleDay = (d: string) => {
    setAvailableDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (role === 'worker' && selectedSkills.length === 0) {
      setError(t.auth.selectSkills);
      return;
    }

    const districtObj = MAHARASHTRA_DISTRICTS.find((d) => d.name === district) || MAHARASHTRA_DISTRICTS[0];
    // Slight deterministic offset based on village string so map markers don't sit on exact same pixel
    const jitterLat = ((village.length % 7) - 3) * 0.015;
    const jitterLng = ((village.charCodeAt(0) % 7 || 1) - 3) * 0.015;

    setSubmitting(true);
    try {
      const endpoint = role === 'farmer' ? '/api/auth/register/farmer' : '/api/auth/register/worker';
      const payload =
        role === 'farmer'
          ? {
              full_name: fullName,
              mobile,
              email,
              password,
              village,
              taluka,
              district,
              state,
              profile_photo_url: photoUrl,
              latitude: districtObj.lat + jitterLat,
              longitude: districtObj.lng + jitterLng,
              preferred_language: lang,
            }
          : {
              full_name: fullName,
              mobile,
              email,
              password,
              village,
              current_location: currentLocation || village,
              taluka,
              district,
              state,
              profile_photo_url: photoUrl,
              gender,
              age: age ? Number(age) : null,
              experience_years: Number(experienceYears) || 1,
              skill_ids: selectedSkills,
              daily_wage: Number(dailyWage) || 500,
              hourly_wage: hourlyWage ? Number(hourlyWage) : null,
              working_hours_per_day: Number(workingHours) || 8,
              available_working_days: availableDays,
              transport_charge: Number(transportCharge) || 0,
              max_travel_distance_km: Number(maxDistance) || 25,
              bio,
              latitude: districtObj.lat + jitterLat,
              longitude: districtObj.lng + jitterLng,
              preferred_language: lang,
            };

      const data = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setAuthData({ user: data.user, farmerProfile: data.farmerProfile, workerProfile: data.workerProfile });
      showToast(t.common.savedSuccess, 'success');
      navigate(role === 'worker' ? '/worker' : '/farmer');
    } catch (err: any) {
      setError(err.message || t.common.errorOccurred);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        {/* Role Switcher */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => switchRole('farmer')}
            className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm sm:text-base font-extrabold transition-colors ${
              role === 'farmer'
                ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Tractor size={22} weight="fill" />
            <span>{t.auth.registerFarmerBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => switchRole('worker')}
            className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm sm:text-base font-extrabold transition-colors ${
              role === 'worker'
                ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <UsersThree size={22} weight="fill" />
            <span>{t.auth.registerWorkerBtn}</span>
          </button>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900">
          {role === 'farmer' ? t.auth.farmerRegTitle : t.auth.workerRegTitle}
        </h1>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Photo upload */}
          <div className="flex items-center gap-4">
            {photoUrl ? (
              <img src={photoUrl} alt="Preview" className="h-16 w-16 rounded-2xl object-cover border border-emerald-300" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700">
                <Camera size={28} />
              </div>
            )}
            <div className="flex-1">
              <label htmlFor="reg-photo" className="block text-sm font-bold text-slate-800 mb-1">
                {t.auth.photoOptional}
              </label>
              <input
                id="reg-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-emerald-900 hover:file:bg-emerald-200"
              />
              {uploading && <span className="text-xs text-emerald-700">{t.auth.uploadingPhoto}</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-name" className="text-sm font-bold text-slate-800">
                {t.auth.fullName} *
              </label>
              <input
                id="reg-name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="sm-input w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-mobile" className="text-sm font-bold text-slate-800">
                {t.auth.mobile} *
              </label>
              <input
                id="reg-mobile"
                type="tel"
                inputMode="numeric"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                autoComplete="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210"
                className="sm-input w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-email" className="text-sm font-bold text-slate-800">
                {t.auth.emailOptional}
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="sm-input w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-password" className="text-sm font-bold text-slate-800">
                {t.auth.password} *
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="sm-input w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-village" className="text-sm font-bold text-slate-800">
                {t.auth.village} *
              </label>
              <input
                id="reg-village"
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="sm-input w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-taluka" className="text-sm font-bold text-slate-800">
                {t.auth.taluka}
              </label>
              <input
                id="reg-taluka"
                type="text"
                value={taluka}
                onChange={(e) => setTaluka(e.target.value)}
                className="sm-input w-full"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-district" className="text-sm font-bold text-slate-800">
                {t.auth.district} *
              </label>
              <select
                id="reg-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="sm-input w-full"
              >
                {MAHARASHTRA_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-state" className="text-sm font-bold text-slate-800">
                {t.auth.state} *
              </label>
              <select
                id="reg-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="sm-input w-full"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {role === 'worker' && (
            <div className="space-y-5 border-t border-slate-200 pt-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-cur-loc" className="text-sm font-bold text-slate-800">
                    {t.auth.currentLocation}
                  </label>
                  <input
                    id="w-cur-loc"
                    type="text"
                    value={currentLocation}
                    onChange={(e) => setCurrentLocation(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="w-gender" className="text-sm font-bold text-slate-800">
                      {t.auth.genderOptional}
                    </label>
                    <select id="w-gender" value={gender} onChange={(e) => setGender(e.target.value)} className="sm-input w-full">
                      <option value="">-</option>
                      <option value="Male">{t.auth.male}</option>
                      <option value="Female">{t.auth.female}</option>
                      <option value="Other">{t.auth.otherGender}</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="w-age" className="text-sm font-bold text-slate-800">
                      {t.auth.ageOptional}
                    </label>
                    <input
                      id="w-age"
                      type="number"
                      min={18}
                      max={80}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="sm-input w-full"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-exp" className="text-sm font-bold text-slate-800">
                    {t.auth.experienceYears} *
                  </label>
                  <input
                    id="w-exp"
                    type="number"
                    min={0}
                    max={60}
                    required
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-wage" className="text-sm font-bold text-slate-800">
                    {t.auth.dailyWage} *
                  </label>
                  <input
                    id="w-wage"
                    type="number"
                    min={100}
                    required
                    value={dailyWage}
                    onChange={(e) => setDailyWage(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-hwage" className="text-sm font-bold text-slate-800">
                    {t.auth.hourlyWageOptional}
                  </label>
                  <input
                    id="w-hwage"
                    type="number"
                    min={0}
                    value={hourlyWage}
                    onChange={(e) => setHourlyWage(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-hours" className="text-sm font-bold text-slate-800">
                    {t.auth.workingHours} *
                  </label>
                  <input
                    id="w-hours"
                    type="number"
                    min={1}
                    max={16}
                    required
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-transport" className="text-sm font-bold text-slate-800">
                    {t.auth.transportCharge} *
                  </label>
                  <input
                    id="w-transport"
                    type="number"
                    min={0}
                    required
                    value={transportCharge}
                    onChange={(e) => setTransportCharge(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="w-dist" className="text-sm font-bold text-slate-800">
                    {t.auth.maxDistance} *
                  </label>
                  <input
                    id="w-dist"
                    type="number"
                    min={1}
                    max={300}
                    required
                    value={maxDistance}
                    onChange={(e) => setMaxDistance(e.target.value)}
                    className="sm-input w-full"
                  />
                </div>
              </div>

              {/* Multi-select Skills */}
              <div>
                <p className="text-sm font-bold text-slate-800 mb-2">{t.auth.selectSkills} *</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {skills.map((skill) => {
                    const checked = selectedSkills.includes(skill.id);
                    return (
                      <label
                        key={skill.id}
                        className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                          checked
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSkill(skill.id)}
                          className="h-4 w-4 accent-emerald-700"
                        />
                        <span>{skillLabel(skill)}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Available days */}
              <div>
                <p className="text-sm font-bold text-slate-800 mb-2">{t.auth.availableDays}</p>
                <div className="flex flex-wrap gap-2">
                  {DAYS_LIST.map((day) => {
                    const active = availableDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold ${
                          active
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <CheckSquare size={15} weight={active ? 'fill' : 'regular'} />
                        <span>{day}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="w-bio" className="text-sm font-bold text-slate-800">
                  {t.auth.bioAbout}
                </label>
                <textarea
                  id="w-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="sm-input w-full py-2"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || uploading}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-700 text-base font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {submitting ? t.common.loading : t.auth.createAccountBtn}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {t.auth.alreadyHaveAccount}{' '}
          <Link to="/login" className="font-bold text-emerald-700 hover:underline">
            {t.nav.login}
          </Link>
        </p>
      </div>
    </div>
  );
}
