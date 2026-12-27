import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { getUi } from '../utils/i18n.js';

const THEME_STORAGE_KEY = 'aksharayana-theme';
const LANG_STORAGE_KEY = 'aksharayana-lang';
const FONT_SIZE_STORAGE_KEY = 'aksharayana-reader-size';
const FONT_SCALES = new Set(['sm', 'md', 'lg']);

const AppContext = createContext(null);

function readInitialTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function readInitialLang() {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'kn';
  } catch {
    return 'kn';
  }
}

function readInitialFontScale() {
  try {
    const scale = localStorage.getItem(FONT_SIZE_STORAGE_KEY);
    return FONT_SCALES.has(scale) ? scale : 'md';
  } catch {
    return 'md';
  }
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme);
  const [lang, setLang] = useState(readInitialLang);
  const [fontScale, setFontScale] = useState(readInitialFontScale);
  const lenisRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#121A17' : '#FAF5EA');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontScale);
    try {
      localStorage.setItem(FONT_SIZE_STORAGE_KEY, fontScale);
    } catch {
      // Ignore storage restrictions
    }
  }, [fontScale]);

  // Global Lenis liquid smooth scroll (disabled cleanly under prefers-reduced-motion)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return undefined;

    const lenis = new Lenis({
      duration: 0.9,
      wheelMultiplier: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    let rafId = null;
    const raf = (time) => {
      if (document.hidden) {
        rafId = null;
        return;
      }
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (rafId === null) {
        rafId = requestAnimationFrame(raf);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(raf);

    const onReduceChange = (e) => {
      if (e.matches) {
        document.removeEventListener('visibilitychange', onVisibility);
        if (rafId !== null) cancelAnimationFrame(rafId);
        lenis.destroy();
        lenisRef.current = null;
      }
    };
    mq?.addEventListener('change', onReduceChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      mq?.removeEventListener('change', onReduceChange);
      if (rafId !== null) cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const pauseScroll = useCallback((paused) => {
    if (!lenisRef.current) return;
    if (paused) lenisRef.current.stop();
    else lenisRef.current.start();
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
      lang,
      setLang,
      toggleLang: () => setLang((prev) => (prev === 'kn' ? 'en' : 'kn')),
      fontScale,
      setFontScale,
      pauseScroll,
      scrollToTop,
      ui: getUi(lang),
    }),
    [theme, lang, fontScale, pauseScroll, scrollToTop]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
