import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeSlash, SignIn, UserCheck } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../lib/api';

export function LoginPage() {
  const { t } = useLanguage();
  const { setAuthData } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const performLogin = async (idVal: string, passVal: string) => {
    setError('');
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: idVal, password: passVal }),
      });
      setAuthData({ user: data.user, farmerProfile: data.farmerProfile, workerProfile: data.workerProfile });
      showToast(`${t.common.savedSuccess} (${data.user.full_name})`, 'success');
      if (data.user.role === 'admin') navigate('/admin');
      else if (data.user.role === 'worker') navigate('/worker');
      else navigate('/farmer');
    } catch (err: any) {
      setError(err.message || t.common.errorOccurred);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(identifier, password);
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-900">{t.auth.loginTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">{t.auth.loginSubtitle}</p>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-identifier" className="text-sm font-bold text-slate-800">
              {t.auth.mobileOrEmail} *
            </label>
            <input
              id="login-identifier"
              name="identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="9822111111"
              className="sm-input w-full"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-sm font-bold text-slate-800">
              {t.auth.password} *
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPass ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="sm-input w-full pr-12"
              />
              <button
                type="button"
                aria-pressed={showPass}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                {showPass ? <EyeSlash size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 text-base font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <SignIn size={20} weight="bold" />
            <span>{submitting ? t.common.loading : t.auth.loginBtn}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <p className="text-sm font-semibold text-slate-700 mb-3">{t.auth.noAccount}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/register?role=farmer"
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-700 px-4 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
            >
              {t.auth.registerFarmerBtn}
            </Link>
            <Link
              to="/register?role=worker"
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-700 px-4 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
            >
              {t.auth.registerWorkerBtn}
            </Link>
          </div>
        </div>
      </div>

      {/* Clearly Marked Demo Accounts Section */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <UserCheck size={20} weight="fill" className="text-amber-700" />
          <h2 className="text-sm font-extrabold text-amber-950">{t.auth.demoAccountsTitle}</h2>
        </div>
        <p className="text-xs text-amber-900">{t.auth.demoAccountsNote}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={() => performLogin('9822111111', 'Farmer@123')}
            className="rounded-xl border border-amber-300 bg-white px-3 py-2.5 text-left text-xs font-bold text-slate-900 hover:bg-amber-100"
          >
            <div>{t.auth.demoFarmer}</div>
            <div className="mt-0.5 text-[11px] font-normal text-slate-600">9822111111 / Farmer@123</div>
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => performLogin('9765111111', 'Worker@123')}
            className="rounded-xl border border-amber-300 bg-white px-3 py-2.5 text-left text-xs font-bold text-slate-900 hover:bg-amber-100"
          >
            <div>{t.auth.demoWorker}</div>
            <div className="mt-0.5 text-[11px] font-normal text-slate-600">9765111111 / Worker@123</div>
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => performLogin('9000000000', 'Admin@123')}
            className="rounded-xl border border-amber-300 bg-white px-3 py-2.5 text-left text-xs font-bold text-slate-900 hover:bg-amber-100"
          >
            <div>{t.auth.demoAdmin}</div>
            <div className="mt-0.5 text-[11px] font-normal text-slate-600">9000000000 / Admin@123</div>
          </button>
        </div>
      </div>
    </div>
  );
}
