import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Phone, Search, X } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext.js';
import { searchWelfareSchemes } from '../../shared/retrieval.js';
import { isSafeOfficialUrl } from '../../shared/safetyGuardrail.js';
import type { BeneficiaryRole, SchemeCategory, WelfareScheme } from '../../shared/types.js';

interface SchemeExplorerProps {
  readonly selectedSchemeId: string | null;
  readonly onSelectSchemeId: (id: string | null) => void;
}

const CATEGORIES: readonly (SchemeCategory | 'all')[] = [
  'all',
  'education',
  'healthcare',
  'financial',
  'documentation',
  'housing_legal',
  'emergency',
];

const ROLES: readonly (BeneficiaryRole | 'all')[] = [
  'all',
  'serving_family',
  'esm',
  'veer_nari',
  'dependent_child',
  'dependent_parent',
];

export function SchemeExplorer({
  selectedSchemeId,
  onSelectSchemeId,
}: SchemeExplorerProps) {
  const { language, simpleLanguage, t, announce } = useAccessibility();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<SchemeCategory | 'all'>('all');
  const [role, setRole] = useState<BeneficiaryRole | 'all'>('all');

  const schemes = useMemo(
    () =>
      searchWelfareSchemes({
        query: searchQuery,
        category,
        role,
      }),
    [searchQuery, category, role],
  );

  const activeScheme: WelfareScheme | null = useMemo(() => {
    if (!selectedSchemeId) {
      return null;
    }
    return schemes.find((s) => s.id === selectedSchemeId) ??
      searchWelfareSchemes({}).find((s) => s.id === selectedSchemeId) ??
      null;
  }, [selectedSchemeId, schemes]);

  useEffect(() => {
    if (!activeScheme) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onSelectSchemeId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScheme, onSelectSchemeId]);

  const handleCategoryChange = (nextCategory: SchemeCategory | 'all') => {
    setCategory(nextCategory);
    announce(`Filtered by ${t.categories[nextCategory]}`);
  };

  return (
    <section
      id="panel-schemes"
      role="tabpanel"
      aria-labelledby="tab-schemes"
      className="space-y-6"
    >
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">{t.schemes.heading}</h2>
          <p className="hc-muted text-sm font-semibold text-slate-600" aria-live="polite">
            {schemes.length} {t.schemes.countText}
          </p>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-[1fr_240px]">
          <div>
            <label htmlFor="scheme-search-input" className="block text-sm font-semibold text-slate-800">
              {t.schemes.searchLabel}
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="scheme-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.schemes.searchPlaceholder}
                className="hc-surface-alt w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="scheme-role-filter" className="block text-sm font-semibold text-slate-800">
              {t.schemes.roleLabel}
            </label>
            <select
              id="scheme-role-filter"
              value={role}
              onChange={(e) => setRole(e.target.value as BeneficiaryRole | 'all')}
              className="hc-surface-alt mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {t.roles[r]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="group"
          aria-label={t.schemes.categoryLabel}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'hc-accent-btn bg-slate-900 text-white'
                  : 'hc-surface-alt border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Scheme Cards */}
      {schemes.length === 0 ? (
        <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          {t.schemes.noResults}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {schemes.map((scheme) => {
            const safeUrl = isSafeOfficialUrl(scheme.officialSource.url);
            return (
              <article
                key={scheme.id}
                className="hc-surface flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-amber-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                      {t.categories[scheme.category]}
                    </span>
                    <span className="text-xs font-mono text-slate-500">{scheme.code}</span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {scheme.title[language]}
                  </h3>

                  <p className="hc-muted mt-2 text-sm text-slate-700">
                    {simpleLanguage ? scheme.simpleSummary[language] : scheme.summary[language]}
                  </p>

                  <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                    {scheme.benefitHighlight}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectSchemeId(scheme.id)}
                    className="hc-accent-btn rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {t.schemes.viewDetails}
                  </button>

                  {safeUrl && (
                    <a
                      href={scheme.officialSource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hc-link inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline"
                    >
                      <span>{t.schemes.officialPortal}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Accessible Scheme Detail Dialog */}
      {activeScheme && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="scheme-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
        >
          <div className="hc-surface max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-300 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wide text-amber-800">
                  {activeScheme.code} • {activeScheme.officialSource.authority}
                </span>
                <h3 id="scheme-dialog-title" className="mt-1 text-xl font-bold text-slate-900">
                  {activeScheme.title[language]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectSchemeId(null)}
                aria-label={t.schemes.closeDetails}
                className="rounded-lg border border-slate-300 p-2 text-slate-700 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <p className="text-slate-800">{activeScheme.summary[language]}</p>

              <div>
                <h4 className="font-bold text-slate-900">{t.assistant.eligibilityTitle}</h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-slate-700">
                  {activeScheme.eligibilityCriteria.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-900">{t.assistant.documentsTitle}</h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-slate-700">
                  {activeScheme.requiredDocuments.map((doc) => (
                    <li key={doc}>{doc}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-900">{t.assistant.nextStepsTitle}</h4>
                <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-slate-700">
                  {activeScheme.applicationSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                {activeScheme.helpline && (
                  <p className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                    <Phone className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>
                      {t.schemes.helplineLabel}: {activeScheme.helpline}
                    </span>
                  </p>
                )}

                {isSafeOfficialUrl(activeScheme.officialSource.url) && (
                  <a
                    href={activeScheme.officialSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hc-accent-btn inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <span>{activeScheme.officialSource.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
