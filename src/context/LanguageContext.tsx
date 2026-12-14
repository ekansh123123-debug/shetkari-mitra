import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type Language, type Translations } from '../i18n/translations';
import { apiFetch } from '../lib/api';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language, syncServer?: boolean) => void;
  t: Translations;
  skillLabel: (skill: { name_mr: string; name_hi: string; name_en: string }) => string;
  localizedField: (obj: Record<string, any>, base: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'shetkari_mitra_lang';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'mr' || saved === 'hi' || saved === 'en') return saved;
    return 'mr';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const setLang = (next: Language, syncServer = true) => {
    setLangState(next);
    if (syncServer) {
      apiFetch('/api/auth/language', {
        method: 'PATCH',
        body: JSON.stringify({ language: next }),
      }).catch(() => {});
    }
  };

  const skillLabel = (skill: { name_mr: string; name_hi: string; name_en: string }) => {
    if (lang === 'mr') return skill.name_mr || skill.name_en;
    if (lang === 'hi') return skill.name_hi || skill.name_en;
    return skill.name_en;
  };

  const localizedField = (obj: Record<string, any>, base: string) => {
    return obj?.[`${base}_${lang}`] || obj?.[`${base}_en`] || '';
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang], skillLabel, localizedField }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
