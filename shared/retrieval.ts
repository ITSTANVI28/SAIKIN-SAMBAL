import { WELFARE_SCHEMES } from './schemesData.js';
import type {
  BeneficiaryRole,
  SchemeCategory,
  ServiceBranch,
  SupportedLanguage,
  WelfareScheme,
} from './types.js';

const QUERY_SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  college: ['scholarship', 'pmss', 'education', 'degree'],
  tuition: ['scholarship', 'education', 'school', 'fee'],
  study: ['education', 'scholarship', 'school', 'pmss'],
  doctor: ['healthcare', 'echs', 'medical', 'hospital'],
  sick: ['healthcare', 'echs', 'medical', 'hospital'],
  medicine: ['echs', 'healthcare', 'medical'],
  money: ['financial', 'grant', 'pension', 'affdf'],
  loan: ['financial', 'grant', 'housing'],
  wedding: ['marriage', 'daughter', 'affdf', 'grant'],
  shaadi: ['marriage', 'daughter', 'affdf', 'grant'],
  martyr: ['veer nari', 'widow', 'casualty', 'emergency'],
  shaheed: ['veer nari', 'widow', 'casualty', 'emergency'],
  widow: ['veer nari', 'family pension', 'casualty'],
  pension: ['sparsh', 'ppo', 'family pension', 'dlc'],
  lawyer: ['legal', 'nalsa', 'court', 'property'],
  anxiety: ['mental health', 'stress', 'tele-manas', 'counselling'],
  depression: ['mental health', 'stress', 'tele-manas', 'counselling'],
  card: ['echs', 'zsb', 'id card', 'registration'],
};

interface IndexedScheme {
  readonly scheme: WelfareScheme;
  readonly tokens: ReadonlySet<string>;
  readonly weightedText: string;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

/**
 * Pre-indexed scheme catalog for sub-millisecond retrieval.
 */
const INDEXED_SCHEMES: readonly IndexedScheme[] = WELFARE_SCHEMES.map((scheme) => {
  const combined = [
    scheme.code,
    scheme.title.en,
    scheme.title.hi,
    scheme.title.mr,
    scheme.title.ta,
    scheme.summary.en,
    scheme.simpleSummary.en,
    scheme.category,
    scheme.benefitHighlight,
    ...scheme.keywords,
    ...scheme.eligibilityCriteria,
    ...scheme.requiredDocuments,
    ...scheme.eligibleRoles,
  ].join(' ');

  return {
    scheme,
    tokens: new Set(tokenize(combined)),
    weightedText: combined.toLowerCase(),
  };
});

export interface SearchFilterOptions {
  readonly query?: string;
  readonly category?: SchemeCategory | 'all';
  readonly role?: BeneficiaryRole | 'all';
  readonly branch?: ServiceBranch;
  readonly limit?: number;
}

/**
 * Expands user query tokens with welfare domain synonyms for reliable recall.
 */
function expandQueryTokens(rawQuery: string): string[] {
  const baseTokens = tokenize(rawQuery);
  const expanded = new Set<string>(baseTokens);
  for (const token of baseTokens) {
    const synonyms = QUERY_SYNONYMS[token];
    if (synonyms) {
      for (const syn of synonyms) {
        for (const sub of tokenize(syn)) {
          expanded.add(sub);
        }
      }
    }
  }
  return Array.from(expanded);
}

/**
 * Retrieves and ranks welfare schemes using deterministic TF-weighted keyword & synonym scoring.
 */
export function searchWelfareSchemes(options: SearchFilterOptions = {}): WelfareScheme[] {
  const {
    query = '',
    category = 'all',
    role = 'all',
    branch = 'all',
    limit = WELFARE_SCHEMES.length,
  } = options;

  const filtered = INDEXED_SCHEMES.filter(({ scheme }) => {
    if (category !== 'all' && scheme.category !== category) {
      return false;
    }
    if (role !== 'all' && !scheme.eligibleRoles.includes(role)) {
      return false;
    }
    if (branch !== 'all' && !scheme.branches.includes('all') && !scheme.branches.includes(branch)) {
      return false;
    }
    return true;
  });

  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) {
    return filtered.slice(0, limit).map((item) => item.scheme);
  }

  const queryTokens = expandQueryTokens(cleanQuery);

  const scored = filtered
    .map((entry) => {
      let score = 0;
      const titleLower = entry.scheme.title.en.toLowerCase();

      if (titleLower.includes(cleanQuery)) {
        score += 12;
      }

      for (const token of queryTokens) {
        if (entry.scheme.keywords.some((kw) => kw.includes(token))) {
          score += 5;
        }
        if (titleLower.includes(token)) {
          score += 4;
        }
        if (entry.tokens.has(token)) {
          score += 2;
        } else if (entry.weightedText.includes(token)) {
          score += 1;
        }
      }

      return { scheme: entry.scheme, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    // Return top category-matched entries as helpful fallback only if query yielded zero token hits
    return [];
  }

  return scored.slice(0, limit).map((item) => item.scheme);
}

/**
 * Formats retrieved schemes into a structured RAG context block for Gemini prompt grounding.
 */
export function buildGroundedContext(
  schemes: readonly WelfareScheme[],
  language: SupportedLanguage,
): string {
  if (schemes.length === 0) {
    return 'No specific matching scheme found in verified catalog; advise user to consult nearest Zila Sainik Board (ksb.gov.in).';
  }

  return schemes
    .map((s, idx) => {
      return [
        `[${idx + 1}] ${s.title[language]} (${s.code})`,
        `Category: ${s.category} | Eligible: ${s.eligibleRoles.join(', ')}`,
        `Summary: ${s.summary.en}`,
        `Key Benefit: ${s.benefitHighlight}`,
        `Eligibility: ${s.eligibilityCriteria.join(' ; ')}`,
        `Required Documents: ${s.requiredDocuments.join(' ; ')}`,
        `Steps: ${s.applicationSteps.join(' -> ')}`,
        `Official Source: ${s.officialSource.label} (${s.officialSource.url})`,
        s.helpline ? `Helpline: ${s.helpline}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n---\n\n');
}
