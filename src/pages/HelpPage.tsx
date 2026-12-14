import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall, Question, ShieldWarning } from '@phosphor-icons/react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../lib/api';

export function HelpPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [complaints, setComplaints] = useState<any[]>([]);
  const [category, setCategory] = useState('other');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const loadComplaints = () => {
    if (!user) return;
    apiFetch('/api/complaints')
      .then((d) => setComplaints(d.complaints || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadComplaints();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/complaints', {
        method: 'POST',
        body: JSON.stringify({ category, subject, description }),
      });
      showToast(t.common.savedSuccess, 'success');
      setSubject('');
      setDescription('');
      loadComplaints();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.help.title}</h1>
        <p className="mt-1 text-sm text-slate-600">{t.help.subtitle}</p>
      </div>

      {/* Emergency Contacts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a
          href="tel:18001801551"
          className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 hover:bg-emerald-100"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <PhoneCall size={24} weight="fill" />
          </span>
          <div>
            <div className="text-xs font-bold text-emerald-800">{t.help.kisanHelpline}</div>
            <div className="text-xl font-extrabold text-emerald-950">1800-180-1551</div>
          </div>
        </a>
        <a
          href="tel:112"
          className="flex items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 hover:bg-red-100"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-600 text-white">
            <PhoneCall size={24} weight="fill" />
          </span>
          <div>
            <div className="text-xs font-bold text-red-800">{t.help.emergencyPolice}</div>
            <div className="text-xl font-extrabold text-red-950">112 / 108</div>
          </div>
        </a>
      </div>

      {/* FAQs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Question size={24} weight="fill" className="text-emerald-700" />
          <h2 className="text-lg font-extrabold text-slate-900">{t.help.faqTitle}</h2>
        </div>
        <div className="space-y-3">
          {t.help.faqs.map((faq) => (
            <div key={faq.q} className="rounded-xl bg-slate-50 border border-slate-100 p-4">
              <h3 className="font-bold text-slate-900">{faq.q}</h3>
              <p className="mt-1 text-sm text-slate-700 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Submit Complaint / Support Ticket */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldWarning size={24} weight="fill" className="text-amber-600" />
          <h2 className="text-lg font-extrabold text-slate-900">{t.help.submitComplaintTitle}</h2>
        </div>

        {!user ? (
          <div className="rounded-xl bg-slate-50 p-4 text-sm">
            <Link to="/login" className="font-bold text-emerald-700 hover:underline">
              {t.nav.login}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
            <div>
              <label className="block text-xs font-bold mb-1">{t.help.category}</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="sm-input w-full">
                <option value="other">General Support / Help</option>
                <option value="payment_dispute">Payment Dispute</option>
                <option value="fake_profile">Fake Profile</option>
                <option value="no_show">Worker / Farmer No Show</option>
                <option value="misconduct">Misconduct</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.help.subject} *</label>
              <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} className="sm-input w-full" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t.help.description} *</label>
              <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="sm-input w-full py-2" />
            </div>
            <button type="submit" className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-800">
              {t.help.submitBtn}
            </button>
          </form>
        )}

        {user && complaints.length > 0 && (
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <h3 className="text-sm font-extrabold text-slate-800">{t.help.myComplaintsTitle}</h3>
            {complaints.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm">
                <div>
                  <div className="font-bold">{c.subject}</div>
                  <div className="text-xs text-slate-600">{c.description}</div>
                </div>
                <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">{c.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
