import React, { createContext, useContext, useState, useCallback } from 'react';
import { t as translate } from '../i18n';

const LangContext = createContext(null);

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('buildplus_lang') || 'en'; }
    catch { return 'en'; }
  });

  const switchLang = useCallback((code) => {
    setLang(code);
    try { localStorage.setItem('buildplus_lang', code); } catch {}
  }, []);

  const t = useCallback((key) => translate(lang, key), [lang]);

  return (
    <LangContext.Provider value={{ lang, switchLang, t }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used within LangProvider');
  return ctx;
};
