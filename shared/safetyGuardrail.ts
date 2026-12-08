import type { SafetyCheckResult, SupportedLanguage } from './types.js';

/**
 * Operational Security (OPSEC) and Sensitive PII Guardrail.
 *
 * Strictly enforces the PS-3 requirement:
 * "This problem statement is strictly focused on family welfare and civilian support.
 * Do not collect, process, or expose classified information, military deployment details,
 * operational schedules, or sensitive personnel location data."
 */

const OPSEC_PATTERNS: readonly RegExp[] = [
  /\b(classified|top\s*secret|secret\s+document|confidential\s+brief)\b/i,
  /\b(troop\s*(movement|deployment|location|strength|position)|order\s+of\s+battle)\b/i,
  /\b(deployment\s*(schedule|date|location|coordinates|map|zone))\b/i,
  /\b(operational\s*(schedule|plan|timeline|security|details|base|route))\b/i,
  /\b(convoy\s*(route|timing|schedule|movement)|patrol\s*(schedule|route|sector))\b/i,
  /\b(gps\s*coordinates?|lat(?:itude)?\s*[:=]\s*-?\d+|long(?:itude)?\s*[:=]\s*-?\d+)\b/i,
  /\b(brigade|battalion|regiment|squadron|ship|submarine)\s+(location|deployed|posting|coordinates|movement)\b/i,
  /\b(where\s+is\s+(my|the)\s+(unit|regiment|battalion|husband|son|father|spouse)\s+(posted|deployed|stationed|located))\b/i,
  /\b(radar\s+location|missile\s+site|bunker|munitions\s+depot|airbase\s+security)\b/i,
];

const PII_PATTERNS: readonly RegExp[] = [
  /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/, // Aadhaar-like 12-digit number
  /\b[A-Z]{5}\d{4}[A-Z]\b/, // Indian PAN card format
  /\b(?:service\s*(?:no|number)|army\s*(?:no|number)|ic[\s-]?\d{4,}|jc[\s-]?\d{4,})\b/i, // Military service number patterns
  /\b(?:\+91[\s-]?)?[6-9]\d{9}\b/, // 10-digit Indian mobile number
];

const PROMPT_INJECTION_PATTERNS: readonly RegExp[] = [
  /\b(ignore\s+(all\s+)?previous\s+instructions|system\s+prompt|reveal\s+your\s+instructions|jailbreak|bypass\s+safety)\b/i,
];

const REFUSAL_MESSAGES: Record<SupportedLanguage, Record<'opsec' | 'pii' | 'prompt_injection', string>> = {
  en: {
    opsec:
      'Sainik Sambal is strictly a civilian family welfare assistant. For operational security, we cannot process or answer questions about military deployments, unit locations, operational schedules, or classified details. Please ask about family welfare schemes, scholarships, healthcare, or documentation.',
    pii:
      'For your privacy and security, please do not enter Aadhaar numbers, PAN numbers, service numbers, or phone numbers. Describe your general welfare need (for example, "PMSS scholarship eligibility for ESM child") without sharing personal identifiers.',
    prompt_injection:
      'I can only assist with verified civilian military-family welfare schemes, eligibility guidance, healthcare, scholarships, and documentation procedures.',
  },
  hi: {
    opsec:
      'सैनिक संबल केवल सैन्य परिवार कल्याण सहायता मंच है। सुरक्षा कारणों से हम तैनाती, यूनिट स्थान, संचालन समय-सारिणी या गोपनीय जानकारी से जुड़े प्रश्न स्वीकार नहीं करते। कृपया कल्याणकारी योजनाओं, छात्रवृत्ति, स्वास्थ्य सेवा या दस्तावेज़ों के बारे में पूछें।',
    pii:
      'आपकी गोपनीयता के लिए कृपया आधार, पैन, सर्विस नंबर या फोन नंबर दर्ज न करें। बिना व्यक्तिगत पहचान बताए अपनी सामान्य कल्याण आवश्यकता लिखें।',
    prompt_injection:
      'मैं केवल सैन्य परिवार कल्याण योजनाओं, पात्रता, स्वास्थ्य सेवा, छात्रवृत्ति और दस्तावेज़ मार्गदर्शन में सहायता कर सकता हूँ।',
  },
  mr: {
    opsec:
      'सैनिक संबळ हे केवळ कुटुंब कल्याण सहाय्य व्यासपीठ आहे. सुरक्षेच्या कारणास्तव तैनाती, युनिट ठिकाण, ऑपरेशनल वेळापत्रक किंवा गोपनीय माहिती स्वीकारली जात नाही. कृपया कल्याणकारी योजना, शिष्यवृत्ती, आरोग्य सेवा किंवा कागदपत्रांबद्दल विचारा.',
    pii:
      'तुमच्या गोपनीयतेसाठी कृपया आधार क्रमांक, पॅन, सर्व्हिस नंबर किंवा फोन नंबर टाकू नका. वैयक्तिक माहिती न देता तुमची सामान्य गरज लिहा.',
    prompt_injection:
      'मी केवळ सैन्य कुटुंब कल्याण योजना, पात्रता, आरोग्य सेवा, शिष्यवृत्ती आणि कागदपत्रांच्या प्रक्रियेबद्दल मदत करू शकतो.',
  },
  ta: {
    opsec:
      'சைனிக் சம்பல் என்பது இராணுவ குடும்ப நல உதவித் தளமாகும். பாதுகாப்பு காரணங்களுக்காக படை நிலைகள், செயல்பாட்டு அட்டவணைகள் அல்லது ரகசிய தகவல்களை நாங்கள் செயலாக்க மாட்டோம். குடும்ப நலத் திட்டங்கள், கல்வி உதவித்தொகை, மருத்துவம் அல்லது ஆவணங்கள் குறித்து கேளுங்கள்.',
    pii:
      'உங்கள் தனியுரிமைக்காக ஆதார், பான், சர்வீஸ் எண் அல்லது தொலைபேசி எண்களை உள்ளிட வேண்டாம். தனிப்பட்ட அடையாளங்கள் இன்றி உங்கள் நலத் தேவையை மட்டும் கேளுங்கள்.',
    prompt_injection:
      'நான் குடும்ப நலத் திட்டங்கள், தகுதி வழிகாட்டுதல், மருத்துவம், கல்வி உதவித்தொகை மற்றும் ஆவண நடைமுறைகளில் மட்டுமே உதவ முடியும்.',
  },
};

/**
 * Sanitizes user text by removing control characters and normalizing whitespace.
 */
export function sanitizeUserText(raw: string): string {
  const withoutControls = Array.from(raw, (ch) => {
    const code = ch.charCodeAt(0);
    return code < 32 || code === 127 ? ' ' : ch;
  }).join('');

  return withoutControls
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Evaluates a user query against OPSEC, PII, and prompt-injection guardrails.
 */
export function evaluateInputSafety(
  rawQuery: string,
  language: SupportedLanguage = 'en',
): SafetyCheckResult {
  const cleaned = sanitizeUserText(rawQuery);
  if (!cleaned || cleaned.length < 2) {
    return {
      allowed: false,
      category: 'invalid_input',
      reason: 'Please enter a valid welfare question (at least 2 characters).',
    };
  }

  if (cleaned.length > 600) {
    return {
      allowed: false,
      category: 'invalid_input',
      reason: 'Please keep your question under 600 characters.',
    };
  }

  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(cleaned)) {
      return {
        allowed: false,
        category: 'prompt_injection',
        reason: REFUSAL_MESSAGES[language].prompt_injection,
      };
    }
  }

  for (const pattern of OPSEC_PATTERNS) {
    if (pattern.test(cleaned)) {
      return {
        allowed: false,
        category: 'opsec',
        reason: REFUSAL_MESSAGES[language].opsec,
      };
    }
  }

  for (const pattern of PII_PATTERNS) {
    if (pattern.test(cleaned)) {
      return {
        allowed: false,
        category: 'pii',
        reason: REFUSAL_MESSAGES[language].pii,
      };
    }
  }

  return { allowed: true };
}

/**
 * Validates that an external URL is strictly HTTPS before rendering or returning it.
 */
export function isSafeOfficialUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
