import { evaluateEligibility } from '../../shared/eligibility.js';
import { searchWelfareSchemes } from '../../shared/retrieval.js';
import { evaluateInputSafety, sanitizeUserText } from '../../shared/safetyGuardrail.js';
import type {
  AssistantStructuredResponse,
  BeneficiaryRole,
  EligibilityMatch,
  EligibilityProfile,
  SupportedLanguage,
} from '../../shared/types.js';

export interface AskAssistantParams {
  readonly query: string;
  readonly language: SupportedLanguage;
  readonly role?: BeneficiaryRole | 'all';
  readonly simpleLanguage?: boolean;
}

/**
 * Calls the backend /api/assist endpoint (which enforces OPSEC guardrails and invokes Gemini).
 * Falls back cleanly to local grounded retrieval if the API server is unavailable (e.g. static preview).
 */
export async function askAssistant(
  params: AskAssistantParams,
): Promise<AssistantStructuredResponse> {
  const cleaned = sanitizeUserText(params.query);
  const precheck = evaluateInputSafety(cleaned, params.language);
  if (!precheck.allowed) {
    return {
      mode: 'safety-refusal',
      language: params.language,
      summary: precheck.reason ?? 'Request blocked by safety guardrail.',
      eligibilitySummary: '',
      requiredDocuments: [],
      nextSteps: [
        'Ask about family welfare schemes, education scholarships, healthcare (ECHS), or SPARSH documentation.',
      ],
      relatedSchemes: [],
      citations: [],
      safetyNotice:
        'Informational guidance only — do not enter sensitive personal or operational details.',
      blockedReason: precheck.category,
    };
  }

  try {
    const response = await fetch('/api/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: cleaned,
        language: params.language,
        role: params.role ?? 'all',
        simpleLanguage: Boolean(params.simpleLanguage),
      }),
    });

    const data = (await response.json()) as AssistantStructuredResponse;
    if (response.ok || response.status === 422) {
      return data;
    }
    throw new Error('Unexpected API response');
  } catch {
    const matched = searchWelfareSchemes({
      query: cleaned,
      role: params.role ?? 'all',
      limit: 3,
    });
    const primary = matched[0];
    return {
      mode: 'grounded-fallback',
      language: params.language,
      summary: primary
        ? `${primary.title[params.language]}: ${
            params.simpleLanguage
              ? primary.simpleSummary[params.language]
              : primary.summary[params.language]
          }`
        : 'Please refine your query or explore the Welfare Schemes tab.',
      eligibilitySummary: primary ? primary.eligibilityCriteria.join(' ') : '',
      requiredDocuments: primary ? [...primary.requiredDocuments] : [],
      nextSteps: primary ? [...primary.applicationSteps] : [],
      relatedSchemes: matched,
      citations: matched.map((m) => m.officialSource),
      safetyNotice:
        'Informational guidance only — verify eligibility and submit applications on official government portals.',
    };
  }
}

export async function checkEligibility(
  profile: EligibilityProfile,
): Promise<EligibilityMatch[]> {
  try {
    const response = await fetch('/api/eligibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    if (response.ok) {
      const payload = (await response.json()) as { matches: EligibilityMatch[] };
      return payload.matches;
    }
  } catch {
    // Graceful offline/static fallback
  }
  return evaluateEligibility(profile);
}
