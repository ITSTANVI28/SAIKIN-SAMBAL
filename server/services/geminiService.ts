import { GoogleGenAI, Type } from '@google/genai';
import { buildGroundedContext, searchWelfareSchemes } from '../../shared/retrieval.js';
import { evaluateInputSafety, sanitizeUserText } from '../../shared/safetyGuardrail.js';
import type {
  AssistantStructuredResponse,
  BeneficiaryRole,
  SupportedLanguage,
  WelfareScheme,
} from '../../shared/types.js';

interface CacheEntry {
  readonly expiresAt: number;
  readonly value: AssistantStructuredResponse;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHE_SIZE = 100;
const responseCache = new Map<string, CacheEntry>();

const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  mr: 'Marathi (Devanagari script)',
  ta: 'Tamil (Tamil script)',
};

const SAFETY_NOTICES: Record<SupportedLanguage, string> = {
  en: 'Informational guidance only — verify final eligibility, monetary rates, and submit applications directly on the official portals listed above. Do not share sensitive service or personal IDs.',
  hi: 'यह केवल सूचनात्मक मार्गदर्शन है — अंतिम पात्रता, राशि और आवेदन की पुष्टि ऊपर दिए गए आधिकारिक सरकारी पोर्टल पर ही करें। कृपया गोपनीय सेवा या व्यक्तिगत पहचान साझा न करें।',
  mr: 'ही केवळ माहितीपर मार्गदर्शिका आहे — अंतिम पात्रता, रक्कम व अर्जासाठी वरील अधिकृत सरकारी पोर्टलवरच खात्री करा. कृपया संवेदनशील सेवा किंवा वैयक्तिक माहिती शेअर करू नका.',
  ta: 'இது தகவல் வழிகாட்டல் மட்டுமே — இறுதி தகுதி, உதவித்தொகை மற்றும் விண்ணப்பங்களை மேலே உள்ள அதிகாரப்பூர்வ இணையதளங்களில் சரிபார்க்கவும். தனிப்பட்ட அல்லது இரகசிய தகவல்களைப் பகிர வேண்டாம்.',
};

interface GeminiRawPayload {
  summary?: string;
  eligibilitySummary?: string;
  requiredDocuments?: string[];
  nextSteps?: string[];
}

function buildSystemInstruction(language: SupportedLanguage, simpleLanguage: boolean): string {
  const toneNote = simpleLanguage
    ? 'Use very simple, everyday short sentences suitable for elderly parents or first-time digital users.'
    : 'Use clear, compassionate, structured, jargon-free language.';

  return [
    'You are SAINIK SAMBAL, a compassionate civilian family-welfare assistant for Indian Armed Forces families, veterans (ESM), and Veer Naris.',
    `Respond strictly in ${LANGUAGE_NAMES[language]}. ${toneNote}`,
    'STRICT GROUNDING: Base every scheme detail, eligibility rule, document, and link strictly on the PROVIDED VERIFIED CONTEXT. Do not invent schemes, amounts, or URLs.',
    'STRICT OPSEC & BOUNDARY: Never discuss military deployments, unit locations, operational schedules, or classified details. Do not replace official authorities or offer legal/medical/financial diagnoses.',
    'Return valid JSON matching the exact schema requested.',
  ].join('\n');
}

function buildGroundedFallback(
  schemes: readonly WelfareScheme[],
  language: SupportedLanguage,
  simpleLanguage: boolean,
): AssistantStructuredResponse {
  if (schemes.length === 0) {
    const emptyMessage: Record<SupportedLanguage, string> = {
      en: 'We could not find an exact scheme match for that phrasing. Please contact your nearest Zila Sainik Board (ZSB) or explore the Welfare Scheme Discovery tab on Sainik Sambal.',
      hi: 'इस प्रश्न के लिए सटीक योजना नहीं मिली। कृपया अपने नजदीकी जिला सैनिक बोर्ड (ZSB) से संपर्क करें या योजना खोज टैब देखें।',
      mr: 'या प्रश्नासाठी अचूक योजना सापडली नाही. कृपया तुमच्या जवळच्या जिल्हा सैनिक बोर्डाशी (ZSB) संपर्क साधा किंवा योजना शोध टॅब पहा.',
      ta: 'இந்தக் கேள்விக்கு நேரடித் திட்டம் கிடைக்கவில்லை. அருகிலுள்ள மாவட்ட சைனிக் வாரியத்தை (ZSB) அணுகவும் அல்லது திட்டத் தேடல் பகுதியைப் பார்க்கவும்.',
    };
    return {
      mode: 'grounded-fallback',
      language,
      summary: emptyMessage[language],
      eligibilitySummary:
        'Most military family welfare schemes require an ESM/Widow Identity Card from your Zila Sainik Board or a unit-issued Serving Certificate.',
      requiredDocuments: [
        'ESM / Widow Identity Card (ZSB) or Serving Certificate',
        'Discharge Book / Pension Payment Order (PPO)',
        'Bank Passbook & Aadhaar-linked KYC',
      ],
      nextSteps: [
        'Visit ksb.gov.in to register and locate your district Zila Sainik Board.',
        'Browse categories in the Welfare Discovery section or run the Eligibility Checker.',
      ],
      relatedSchemes: [],
      citations: [
        {
          label: 'Kendriya Sainik Board (KSB)',
          url: 'https://ksb.gov.in/',
          authority: 'Ministry of Defence (DESW)',
          lastVerified: '2026-01',
        },
      ],
      safetyNotice: SAFETY_NOTICES[language],
    };
  }

  const primary = schemes[0];
  const summary = simpleLanguage ? primary.simpleSummary[language] : primary.summary[language];
  const mergedDocs = Array.from(
    new Set(schemes.flatMap((s) => s.requiredDocuments)),
  ).slice(0, 6);

  return {
    mode: 'grounded-fallback',
    language,
    summary: `${primary.title[language]}: ${summary}`,
    eligibilitySummary: primary.eligibilityCriteria.join(' '),
    requiredDocuments: mergedDocs,
    nextSteps: primary.applicationSteps,
    relatedSchemes: schemes,
    citations: schemes.map((s) => s.officialSource),
    safetyNotice: SAFETY_NOTICES[language],
  };
}

export interface AssistQueryInput {
  readonly query: string;
  readonly language: SupportedLanguage;
  readonly role?: BeneficiaryRole | 'all';
  readonly simpleLanguage?: boolean;
}

/**
 * Clears the in-memory assistant cache (primarily for deterministic testing).
 */
export function clearAssistantCache(): void {
  responseCache.clear();
}

/**
 * Processes a welfare assistance query through:
 * 1) OPSEC/PII safety guardrail
 * 2) Local verified RAG retrieval
 * 3) Optional Google Gemini structured synthesis (with deterministic fallback)
 */
export async function generateWelfareAssistance(
  input: AssistQueryInput,
): Promise<AssistantStructuredResponse> {
  const cleanedQuery = sanitizeUserText(input.query);
  const safety = evaluateInputSafety(cleanedQuery, input.language);

  if (!safety.allowed) {
    return {
      mode: 'safety-refusal',
      language: input.language,
      summary: safety.reason ?? 'Request could not be processed for safety reasons.',
      eligibilitySummary: '',
      requiredDocuments: [],
      nextSteps: [
        'Ask about family welfare schemes, education scholarships, healthcare (ECHS), or SPARSH documentation.',
      ],
      relatedSchemes: [],
      citations: [],
      safetyNotice: SAFETY_NOTICES[input.language],
      blockedReason: safety.category,
    };
  }

  const cacheKey = JSON.stringify({
    q: cleanedQuery.toLowerCase(),
    l: input.language,
    r: input.role ?? 'all',
    s: Boolean(input.simpleLanguage),
  });

  const cached = responseCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const matchedSchemes = searchWelfareSchemes({
    query: cleanedQuery,
    role: input.role ?? 'all',
    limit: 3,
  });

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || matchedSchemes.length === 0) {
    const fallback = buildGroundedFallback(
      matchedSchemes,
      input.language,
      Boolean(input.simpleLanguage),
    );
    cacheResponse(cacheKey, fallback);
    return fallback;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    const contextBlock = buildGroundedContext(matchedSchemes, input.language);

    const userPrompt = [
      `USER QUESTION: "${cleanedQuery}"`,
      input.role && input.role !== 'all' ? `BENEFICIARY ROLE: ${input.role}` : '',
      '',
      'VERIFIED WELFARE KNOWLEDGE CONTEXT:',
      contextBlock,
    ]
      .filter(Boolean)
      .join('\n');

    const result = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction: buildSystemInstruction(input.language, Boolean(input.simpleLanguage)),
        temperature: 0.2,
        maxOutputTokens: 700,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            eligibilitySummary: { type: Type.STRING },
            requiredDocuments: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            nextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['summary', 'eligibilitySummary', 'requiredDocuments', 'nextSteps'],
        },
      },
    });

    const parsed = JSON.parse(result.text ?? '{}') as GeminiRawPayload;
    if (!parsed.summary || !Array.isArray(parsed.nextSteps)) {
      throw new Error('Incomplete structured output from Gemini');
    }

    const structured: AssistantStructuredResponse = {
      mode: 'gemini',
      language: input.language,
      summary: parsed.summary,
      eligibilitySummary:
        parsed.eligibilitySummary || matchedSchemes[0].eligibilityCriteria.join(' '),
      requiredDocuments:
        Array.isArray(parsed.requiredDocuments) && parsed.requiredDocuments.length > 0
          ? parsed.requiredDocuments
          : matchedSchemes[0].requiredDocuments,
      nextSteps:
        parsed.nextSteps.length > 0 ? parsed.nextSteps : matchedSchemes[0].applicationSteps,
      relatedSchemes: matchedSchemes,
      citations: matchedSchemes.map((s) => s.officialSource),
      safetyNotice: SAFETY_NOTICES[input.language],
    };

    cacheResponse(cacheKey, structured);
    return structured;
  } catch {
    const fallback = buildGroundedFallback(
      matchedSchemes,
      input.language,
      Boolean(input.simpleLanguage),
    );
    cacheResponse(cacheKey, fallback);
    return fallback;
  }
}

function cacheResponse(key: string, value: AssistantStructuredResponse): void {
  if (responseCache.size >= MAX_CACHE_SIZE) {
    const firstKey = responseCache.keys().next().value;
    if (firstKey) {
      responseCache.delete(firstKey);
    }
  }
  responseCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    value,
  });
}
