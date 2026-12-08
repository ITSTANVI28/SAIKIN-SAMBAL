import { describe, expect, it } from 'vitest';
import { evaluateEligibility } from '../shared/eligibility.js';
import { buildGroundedContext, searchWelfareSchemes } from '../shared/retrieval.js';
import { isSafeOfficialUrl } from '../shared/safetyGuardrail.js';
import { WELFARE_SCHEMES } from '../shared/schemesData.js';

describe('Welfare Retrieval & Eligibility Engine', () => {
  it('ensures every catalog scheme uses a valid HTTPS official source', () => {
    for (const scheme of WELFARE_SCHEMES) {
      expect(isSafeOfficialUrl(scheme.officialSource.url)).toBe(true);
      expect(scheme.eligibilityCriteria.length).toBeGreaterThan(0);
      expect(scheme.requiredDocuments.length).toBeGreaterThan(0);
      expect(scheme.applicationSteps.length).toBeGreaterThan(0);
    }
  });

  it('ranks PMSS first for scholarship and college queries', () => {
    const results = searchWelfareSchemes({ query: 'college engineering scholarship' });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('pmss-scholarship');
  });

  it('resolves synonym queries like shaadi and doctor', () => {
    const marriage = searchWelfareSchemes({ query: 'daughter shaadi grant' });
    expect(marriage.some((s) => s.id === 'ksb-affdf-grants')).toBe(true);

    const medical = searchWelfareSchemes({ query: 'doctor medicine for parents' });
    expect(medical[0].id).toBe('echs-healthcare');
  });

  it('filters accurately by category and beneficiary role', () => {
    const results = searchWelfareSchemes({
      category: 'healthcare',
      role: 'serving_family',
    });
    expect(results.every((s) => s.category === 'healthcare')).toBe(true);
    expect(results.every((s) => s.eligibleRoles.includes('serving_family'))).toBe(true);
  });

  it('builds grounded context containing official source links', () => {
    const context = buildGroundedContext(WELFARE_SCHEMES.slice(0, 2), 'en');
    expect(context).toContain('https://ksb.gov.in/pmss.htm');
    expect(context).toContain('https://www.echs.gov.in/');
  });

  it('computes readiness notes for ESM without ZSB card', () => {
    const matches = evaluateEligibility({
      role: 'esm',
      branch: 'army',
      category: 'financial',
      incomeTier: 'below_threshold',
      hasEsmIdCard: false,
    });
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].readinessNotes.some((n) => n.includes('Zila Sainik Board'))).toBe(true);
  });
});
