import { WELFARE_SCHEMES } from './schemesData.js';
import type { EligibilityMatch, EligibilityProfile } from './types.js';

/**
 * Matches non-identifying user profile choices to eligible military family welfare schemes
 * and produces readiness notes without collecting any personal identifiers.
 */
export function evaluateEligibility(profile: EligibilityProfile): EligibilityMatch[] {
  return WELFARE_SCHEMES.filter((scheme) => {
    const roleMatches = scheme.eligibleRoles.includes(profile.role);
    const branchMatches =
      profile.branch === 'all' ||
      scheme.branches.includes('all') ||
      scheme.branches.includes(profile.branch);
    const categoryMatches =
      !profile.category || profile.category === 'all' || scheme.category === profile.category;

    return roleMatches && branchMatches && categoryMatches;
  }).map((scheme) => {
    const readinessNotes: string[] = [];

    if (!profile.hasEsmIdCard && (profile.role === 'esm' || profile.role === 'veer_nari')) {
      readinessNotes.push(
        'Action first: Obtain your ESM/Widow Identity Card at your Zila Sainik Board (ksb.gov.in) before submitting online grants.',
      );
    }

    if (profile.incomeTier === 'below_threshold' && scheme.id === 'ksb-affdf-grants') {
      readinessNotes.push(
        'Priority eligibility: Non-pensioner / lower-income ESM households receive priority consideration under AFFDF grants.',
      );
    }

    if (readinessNotes.length === 0) {
      readinessNotes.push(
        `Keep ${scheme.requiredDocuments.slice(0, 2).join(' and ')} ready before starting on ${scheme.officialSource.label}.`,
      );
    }

    return {
      scheme,
      matchReason: `Matches beneficiary profile (${profile.role.replace('_', ' ')}) under ${scheme.category.replace('_', ' ')}.`,
      readinessNotes,
    };
  });
}
