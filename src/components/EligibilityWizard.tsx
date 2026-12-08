import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Shield } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext.js';
import { checkEligibility } from '../services/apiClient.js';
import type {
  BeneficiaryRole,
  EligibilityMatch,
  SchemeCategory,
  ServiceBranch,
} from '../../shared/types.js';

interface EligibilityWizardProps {
  readonly onOpenSchemeId: (schemeId: string) => void;
}

export function EligibilityWizard({ onOpenSchemeId }: EligibilityWizardProps) {
  const { language, t, announce } = useAccessibility();
  const [role, setRole] = useState<BeneficiaryRole>('esm');
  const [branch, setBranch] = useState<ServiceBranch>('all');
  const [category, setCategory] = useState<SchemeCategory | 'all'>('all');
  const [incomeTier, setIncomeTier] = useState<'all' | 'below_threshold' | 'standard'>('all');
  const [hasEsmIdCard, setHasEsmIdCard] = useState<boolean>(true);
  const [matches, setMatches] = useState<EligibilityMatch[] | null>(null);
  const [loading, setLoading] = useState(false);

  const roles: readonly BeneficiaryRole[] = [
    'serving_family',
    'esm',
    'veer_nari',
    'dependent_child',
    'dependent_parent',
  ];

  const branches: readonly ServiceBranch[] = ['all', 'army', 'navy', 'air_force'];

  const categories: readonly (SchemeCategory | 'all')[] = [
    'all',
    'education',
    'healthcare',
    'financial',
    'documentation',
    'housing_legal',
    'emergency',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const results = await checkEligibility({
      role,
      branch,
      category,
      incomeTier,
      hasEsmIdCard,
    });
    setMatches(results);
    setLoading(false);
    announce(`Found ${results.length} matching welfare schemes.`);
  };

  return (
    <section
      id="panel-eligibility"
      role="tabpanel"
      aria-labelledby="tab-eligibility"
      className="space-y-6"
    >
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{t.eligibility.heading}</h2>
            <p className="hc-muted mt-1 text-sm text-slate-600">{t.eligibility.subheading}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            {t.eligibility.privacyNote}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="elig-role" className="block text-sm font-semibold text-slate-800">
              {t.eligibility.roleQuestion}
            </label>
            <select
              id="elig-role"
              value={role}
              onChange={(e) => setRole(e.target.value as BeneficiaryRole)}
              className="hc-surface-alt mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {t.roles[r]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="elig-branch" className="block text-sm font-semibold text-slate-800">
              {t.eligibility.branchQuestion}
            </label>
            <select
              id="elig-branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value as ServiceBranch)}
              className="hc-surface-alt mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            >
              {branches.map((b) => (
                <option key={b} value={b}>
                  {t.branches[b]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="elig-category" className="block text-sm font-semibold text-slate-800">
              {t.eligibility.categoryQuestion}
            </label>
            <select
              id="elig-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as SchemeCategory | 'all')}
              className="hc-surface-alt mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {t.categories[c]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="elig-income" className="block text-sm font-semibold text-slate-800">
              {t.eligibility.incomeQuestion}
            </label>
            <select
              id="elig-income"
              value={incomeTier}
              onChange={(e) =>
                setIncomeTier(e.target.value as 'all' | 'below_threshold' | 'standard')
              }
              className="hc-surface-alt mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
            >
              <option value="all">Prefer not to specify</option>
              <option value="below_threshold">Non-pensioner / Priority hardship household</option>
              <option value="standard">Pensioner / Standard household</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="hc-surface-alt flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={hasEsmIdCard}
                onChange={(e) => setHasEsmIdCard(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>{t.eligibility.esmCardQuestion}</span>
            </label>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="hc-accent-btn inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.eligibility.checkButton}</span>
            </button>
          </div>
        </form>
      </div>

      {matches && (
        <div
          aria-live="polite"
          className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-lg font-bold text-slate-900">
            {t.eligibility.resultsHeading} ({matches.length})
          </h3>

          <div className="mt-4 space-y-4">
            {matches.map(({ scheme, matchReason, readinessNotes }) => (
              <article
                key={scheme.id}
                className="hc-surface-alt rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-bold text-slate-900">
                      {scheme.title[language]}
                    </h4>
                    <p className="text-xs font-medium text-emerald-800">{matchReason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenSchemeId(scheme.id)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                  >
                    {t.schemes.viewDetails}
                  </button>
                </div>

                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-700">
                  {readinessNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>

                <div className="mt-3">
                  <a
                    href={scheme.officialSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hc-link inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline"
                  >
                    <span>{scheme.officialSource.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
