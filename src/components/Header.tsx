import React, { useRef } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Contrast,
  FileCheck2,
  Globe,
  MessageSquareHeart,
  ShieldCheck,
  Type,
} from 'lucide-react';
import { useAccessibility, type TextScale } from '../context/AccessibilityContext.js';
import type { SupportedLanguage } from '../../shared/types.js';

export type ActiveTab = 'assistant' | 'schemes' | 'eligibility' | 'documents';

interface HeaderProps {
  readonly activeTab: ActiveTab;
  readonly onSelectTab: (tab: ActiveTab) => void;
}

const LANGUAGES: readonly { readonly code: SupportedLanguage; readonly label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
  { code: 'ta', label: 'தமிழ்' },
];

const TEXT_SCALES: readonly { readonly value: TextScale; readonly label: string }[] = [
  { value: 'normal', label: 'A' },
  { value: 'large', label: 'A+' },
  { value: 'xlarge', label: 'A++' },
];

export function Header({ activeTab, onSelectTab }: HeaderProps) {
  const {
    language,
    setLanguage,
    highContrast,
    toggleHighContrast,
    textScale,
    setTextScale,
    simpleLanguage,
    toggleSimpleLanguage,
    t,
  } = useAccessibility();

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabs: readonly {
    readonly id: ActiveTab;
    readonly label: string;
    readonly icon: React.ReactNode;
  }[] = [
    { id: 'assistant', label: t.navTabs.assistant, icon: <MessageSquareHeart className="h-4 w-4" aria-hidden="true" /> },
    { id: 'schemes', label: t.navTabs.schemes, icon: <Compass className="h-4 w-4" aria-hidden="true" /> },
    { id: 'eligibility', label: t.navTabs.eligibility, icon: <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> },
    { id: 'documents', label: t.navTabs.documents, icon: <FileCheck2 className="h-4 w-4" aria-hidden="true" /> },
  ];

  const handleTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }
    event.preventDefault();
    const nextIndex =
      event.key === 'ArrowRight'
        ? (index + 1) % tabs.length
        : (index - 1 + tabs.length) % tabs.length;
    onSelectTab(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <header className="hc-surface border-b border-slate-200 bg-slate-900 text-white">
      <a href="#main-content" className="skip-link">
        {t.skipToMain}
      </a>

      {/* Accessibility & Language Control Bar */}
      <div className="border-b border-slate-800 bg-slate-950/80 px-4 py-2">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs">
          <p className="font-medium text-amber-300">{t.brandTagline}</p>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span className="sr-only">{t.a11y.languageLabel}</span>
              <select
                aria-label={t.a11y.languageLabel}
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-white"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-1" role="group" aria-label={t.a11y.textSizeLabel}>
              <Type className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              {TEXT_SCALES.map((scale) => (
                <button
                  key={scale.value}
                  type="button"
                  onClick={() => setTextScale(scale.value)}
                  aria-pressed={textScale === scale.value}
                  className={`rounded px-2 py-0.5 font-semibold transition ${
                    textScale === scale.value
                      ? 'bg-amber-500 text-slate-950'
                      : 'border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {scale.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleHighContrast}
              aria-pressed={highContrast}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-medium transition ${
                highContrast
                  ? 'bg-yellow-400 text-black'
                  : 'border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.a11y.highContrast}</span>
            </button>

            <button
              type="button"
              onClick={toggleSimpleLanguage}
              aria-pressed={simpleLanguage}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-medium transition ${
                simpleLanguage
                  ? 'bg-emerald-400 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.a11y.simpleLanguage}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Brand Identity & Primary Navigation */}
      <div className="mx-auto max-w-6xl px-4 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-sm">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white md:text-2xl">
                  {t.brandTitle}
                </h1>
                <p className="text-sm text-slate-300">{t.brandSubtitle}</p>
              </div>
            </div>
          </div>

          <nav aria-label="Primary sections">
            <div
              role="tablist"
              aria-label="Sainik Sambal support sections"
              className="flex flex-wrap gap-2"
            >
              {tabs.map((tab, index) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={`tab-${tab.id}`}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => onSelectTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                      isSelected
                        ? 'hc-accent-btn bg-amber-500 text-slate-950 shadow'
                        : 'border border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-800'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Persistent OPSEC & Civilian Support Banner */}
        <div
          role="note"
          aria-label={t.opsecBannerTitle}
          className="hc-surface-alt mt-4 flex items-start gap-3 rounded-lg border border-amber-500/40 bg-slate-800/70 px-3.5 py-2.5 text-xs text-slate-200"
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <div>
            <span className="font-semibold text-amber-300">{t.opsecBannerTitle}: </span>
            <span>{t.opsecBannerBody}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
