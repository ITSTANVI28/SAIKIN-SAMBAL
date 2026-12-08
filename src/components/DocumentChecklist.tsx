import { useEffect, useState } from 'react';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext.js';
import { DOCUMENT_GUIDES } from '../../shared/schemesData.js';
import { isSafeOfficialUrl } from '../../shared/safetyGuardrail.js';

const STORAGE_KEY = 'sainik-sambal-checklist-v1';

export function DocumentChecklist() {
  const { language, t, announce } = useAccessibility();
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [completed]);

  const toggleStep = (stepId: string, stepTitle: string) => {
    setCompleted((prev) => {
      const nextValue = !prev[stepId];
      announce(`${stepTitle} ${nextValue ? 'marked complete' : 'marked incomplete'}`);
      return { ...prev, [stepId]: nextValue };
    });
  };

  const resetAll = () => {
    setCompleted({});
    announce('Document checklists reset');
  };

  return (
    <section
      id="panel-documents"
      role="tabpanel"
      aria-labelledby="tab-documents"
      className="space-y-6"
    >
      <div className="hc-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.documents.heading}</h2>
          <p className="hc-muted mt-1 text-sm text-slate-600">{t.documents.subheading}</p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="hc-surface-alt inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.documents.resetProgress}</span>
        </button>
      </div>

      <div className="space-y-5">
        {DOCUMENT_GUIDES.map((guide) => {
          const doneCount = guide.steps.filter((s) => Boolean(completed[s.id])).length;
          const totalCount = guide.steps.length;
          const percent = Math.round((doneCount / totalCount) * 100);

          return (
            <article
              key={guide.id}
              className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{guide.title[language]}</h3>
                  <p className="hc-muted mt-1 text-sm text-slate-600">
                    {guide.description[language]} • Est. {guide.estimatedTime}
                  </p>
                </div>

                {isSafeOfficialUrl(guide.portalUrl) && (
                  <a
                    href={guide.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hc-link inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                  >
                    <span>{t.documents.openPortal}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>

              {/* Accessible Progress Indicator */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>{t.documents.progressLabel}</span>
                  <span>
                    {doneCount} / {totalCount} ({percent}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={guide.title[language]}
                  aria-valuemin={0}
                  aria-valuemax={totalCount}
                  aria-valuenow={doneCount}
                  className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                >
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-[280px_1fr]">
                <div className="hc-surface-alt rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h4 className="text-sm font-bold text-slate-900">
                    {t.documents.requiredDocsLabel}
                  </h4>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
                    {guide.documents.map((doc) => (
                      <li key={doc}>{doc}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  {guide.steps.map((step) => {
                    const checked = Boolean(completed[step.id]);
                    const inputId = `step-check-${step.id}`;
                    return (
                      <div
                        key={step.id}
                        className={`hc-surface-alt flex items-start gap-3 rounded-xl border p-3.5 transition ${
                          checked
                            ? 'border-emerald-300 bg-emerald-50/60'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          id={inputId}
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStep(step.id, step.title[language])}
                          className="mt-1 h-4 w-4 rounded border-slate-300"
                        />
                        <label htmlFor={inputId} className="cursor-pointer">
                          <span className="block text-sm font-semibold text-slate-900">
                            {step.title[language]}
                          </span>
                          <span className="hc-muted block text-xs text-slate-600">
                            {step.detail[language]}
                          </span>
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
