import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const LocaleContext = createContext(null);
const STORAGE_KEY = 'lobbying-the-law-locale';

function readLocale() {
  if (typeof window === 'undefined') return 'en';

  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(readLocale);

  const setLocale = (nextLocale) => {
    const safeLocale = nextLocale === 'bn' ? 'bn' : 'en';

    try {
      window.localStorage.setItem(STORAGE_KEY, safeLocale);
    } catch {
      // The UI still switches for this page when browser storage is unavailable.
    }

    setLocaleState(safeLocale);
  };

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.locale = locale;
  }, [locale]);

  const value = useMemo(() => ({
    locale,
    setLocale,
    t: (english, bangla) => locale === 'bn' ? bangla : english,
  }), [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error('useLocale must be used inside LocaleProvider.');
  }

  return context;
}
