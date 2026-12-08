export type SupportedLanguage = 'en' | 'hi' | 'mr' | 'ta';

export type SchemeCategory =
  | 'financial'
  | 'education'
  | 'healthcare'
  | 'documentation'
  | 'housing_legal'
  | 'emergency';

export type BeneficiaryRole =
  | 'serving_family'
  | 'esm'
  | 'veer_nari'
  | 'dependent_child'
  | 'dependent_parent';

export type ServiceBranch = 'all' | 'army' | 'navy' | 'air_force';

export interface OfficialSource {
  readonly label: string;
  readonly url: string;
  readonly authority: string;
  readonly lastVerified: string;
}

export interface LocalizedText {
  readonly en: string;
  readonly hi: string;
  readonly mr: string;
  readonly ta: string;
}

export interface WelfareScheme {
  readonly id: string;
  readonly code: string;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly simpleSummary: LocalizedText;
  readonly category: SchemeCategory;
  readonly eligibleRoles: readonly BeneficiaryRole[];
  readonly branches: readonly ServiceBranch[];
  readonly benefitHighlight: string;
  readonly eligibilityCriteria: readonly string[];
  readonly requiredDocuments: readonly string[];
  readonly applicationSteps: readonly string[];
  readonly keywords: readonly string[];
  readonly officialSource: OfficialSource;
  readonly helpline?: string;
}

export interface DocumentGuide {
  readonly id: string;
  readonly title: LocalizedText;
  readonly description: LocalizedText;
  readonly estimatedTime: string;
  readonly portalUrl: string;
  readonly portalName: string;
  readonly steps: readonly {
    readonly id: string;
    readonly title: LocalizedText;
    readonly detail: LocalizedText;
  }[];
  readonly documents: readonly string[];
}

export interface EligibilityProfile {
  readonly role: BeneficiaryRole;
  readonly branch: ServiceBranch;
  readonly category?: SchemeCategory | 'all';
  readonly incomeTier: 'all' | 'below_threshold' | 'standard';
  readonly hasEsmIdCard: boolean;
}

export interface EligibilityMatch {
  readonly scheme: WelfareScheme;
  readonly matchReason: string;
  readonly readinessNotes: readonly string[];
}

export interface AssistantStructuredResponse {
  readonly mode: 'gemini' | 'grounded-fallback' | 'safety-refusal';
  readonly language: SupportedLanguage;
  readonly summary: string;
  readonly eligibilitySummary: string;
  readonly requiredDocuments: readonly string[];
  readonly nextSteps: readonly string[];
  readonly relatedSchemes: readonly WelfareScheme[];
  readonly citations: readonly OfficialSource[];
  readonly safetyNotice: string;
  readonly blockedReason?: string;
}

export interface SafetyCheckResult {
  readonly allowed: boolean;
  readonly category?: 'opsec' | 'pii' | 'prompt_injection' | 'invalid_input';
  readonly reason?: string;
}
