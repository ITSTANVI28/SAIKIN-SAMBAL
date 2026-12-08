import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { TRANSLATIONS, type UiTranslations } from '../i18n/translations.js';
import type { SupportedLanguage } from '../../shared/types.js';

export type TextScale = 'normal' | 'large' | 'xlarge';

interface AccessibilityContextValue {
  readonly language: SupportedLanguage;
  readonly setLanguage: (lang: SupportedLanguage) => void;
  readonly highContrast: boolean;
  readonly toggleHighContrast: () => void;
  readonly textScale: TextScale;
  readonly setTextScale: (scale: TextScale) => void;
  readonly simpleLanguage: boolean;
  readonly toggleSimpleLanguage: () => void;
  readonly t: UiTranslations;
  readonly announcement: string;
  readonly announce: (message: string) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

const SCALE_MAP: Record<TextScale, string> = {
  normal: '1',
  large: '1.125',
  xlarge: '1.25',
};

export function AccessibilityProvider({ children }: { readonly children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>('en');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [textScale, setTextScaleState] = useState<TextScale>('normal');
  const [simpleLanguage, setSimpleLanguage] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (announceTimerRef.current !== null) {
        clearTimeout(announceTimerRef.current);
      }
    };
  }, []);

  const announce = useCallback((message: string) => {
    if (announceTimerRef.current !== null) {
      clearTimeout(announceTimerRef.current);
    }
    setAnnouncement('');
    announceTimerRef.current = setTimeout(() => {
      setAnnouncement(message);
      announceTimerRef.current = null;
    }, 30);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', SCALE_MAP[textScale]);
  }, [textScale]);

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setLanguageState(lang);
      announce(`Language changed to ${lang}`);
    },
    [announce],
  );

  const toggleHighContrast = useCallback(() => {
    setHighContrast((prev) => {
      const next = !prev;
      announce(next ? 'High contrast mode enabled' : 'High contrast mode disabled');
      return next;
    });
  }, [announce]);

  const setTextScale = useCallback(
    (scale: TextScale) => {
      setTextScaleState(scale);
      announce(`Text size set to ${scale}`);
    },
    [announce],
  );

  const toggleSimpleLanguage = useCallback(() => {
    setSimpleLanguage((prev) => {
      const next = !prev;
      announce(next ? 'Simple language mode enabled' : 'Standard language mode enabled');
      return next;
    });
  }, [announce]);

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      language,
      setLanguage,
      highContrast,
      toggleHighContrast,
      textScale,
      setTextScale,
      simpleLanguage,
      toggleSimpleLanguage,
      t: TRANSLATIONS[language],
      announcement,
      announce,
    }),
    [
      language,
      setLanguage,
      highContrast,
      toggleHighContrast,
      textScale,
      setTextScale,
      simpleLanguage,
      toggleSimpleLanguage,
      announcement,
      announce,
    ],
  );

  return (
    <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used inside AccessibilityProvider');
  }
  return ctx;
}
