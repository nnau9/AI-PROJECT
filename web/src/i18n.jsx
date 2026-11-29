import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUAGES, DEFAULT_LANG, isLang, localeOf, getStatusLabels, formatDate } from '@shared/index.js';

// Язык интерфейса: русский (по умолчанию) или казахский.
// Выбор хранится в localStorage и применяется к <html lang>, тексты интерфейса и контент из JSON.

const STORAGE_KEY = 'nnato.lang';

function readStoredLang() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isLang(stored) ? stored : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

const TITLES = {
  ru: 'NNATO — Summer Work Travel для студентов Казахстана',
  kk: 'NNATO — Қазақстан студенттеріне арналған Summer Work Travel',
};

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  const setLang = useCallback((next) => {
    if (!isLang(next)) return;
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* хранилище недоступно — язык действует до перезагрузки */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TITLES[lang] ?? TITLES.ru;
  }, [lang]);

  const value = useMemo(() => {
    const locale = localeOf(lang);
    return {
      lang,
      setLang,
      locale,
      /** t('Русский текст', 'Қазақша мәтін') */
      t: (ru, kk) => (lang === 'kk' && kk !== undefined ? kk : ru),
      labels: getStatusLabels(lang),
      date: (iso) => formatDate(iso, locale),
    };
  }, [lang, setLang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error('useLang: нет LangProvider');
  return value;
}

/** Переключатель Рус / Қаз. */
export function LangSwitch({ className = '' }) {
  const { lang, setLang, t } = useLang();
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={t('Язык сайта', 'Сайт тілі')}>
      {LANGUAGES.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          className={`lang-switch__btn ${lang === l.id ? 'is-active' : ''}`}
          aria-pressed={lang === l.id}
          aria-label={l.name}
          onClick={() => setLang(l.id)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
