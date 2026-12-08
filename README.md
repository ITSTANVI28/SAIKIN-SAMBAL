# SAINIK SAMBAL — AI-Powered Support for Military Families (PS 3)

**Strengthening Those Who Stand Together.**

Sainik Sambal is a centralized, accessible, privacy-first AI support platform that helps military families, Ex-Servicemen (ESM), Veer Naris, and dependents discover welfare schemes, understand eligibility, review required documentation, and connect directly to verified official portals.

---

## Core Capabilities (PS 3 Alignment)

1. **AI-Based Assistance (`POST /api/assist`)**: Uses Google **Gemini** (`@google/genai`) with structured JSON output schema and grounded RAG retrieval (plus deterministic grounded fallback when offline or unconfigured).
2. **Welfare Scheme Discovery**: Searchable and filterable centralized catalog covering Education, Healthcare & Well-being, Financial Grants, SPARSH & Documentation, Housing/Legal Aid, and Veer Nari Support.
3. **Non-PII Eligibility Guidance (`POST /api/eligibility`)**: Privacy-safe 4-question profile matcher returning tailored schemes and readiness notes without collecting personal identifiers.
4. **Educational Support**: Dedicated coverage of PMSS, KSB Education Grants, Army Public Schools / Kendriya Vidyalayas / Sainik Schools.
5. **Healthcare & Well-being Resources**: ECHS 64KB Smart Card guidance and 24x7 confidential Tele-MANAS (14416) family mental health support.
6. **Document & Process Checklists**: Interactive local-only step trackers for ZSB ESM/Widow ID Card, ECHS Card, and SPARSH Annual Digital Life Certificate (DLC).
7. **Multilingual & Accessible Interface**: Full UI and response support in **English, हिन्दी (Hindi), मराठी (Marathi), and தமிழ் (Tamil)**, Simple Language mode, High Contrast (WCAG AAA) mode, adjustable text scaling (`A`, `A+`, `A++`), keyboard navigation, screen-reader live announcements, and Web Speech read-aloud / voice input.

---

## Security & OPSEC Guardrails

- **Strict Civilian Welfare Scope**: `shared/safetyGuardrail.ts` blocks operational security queries (deployments, unit locations, operational schedules, classified terms), PII patterns (Aadhaar, PAN, military service numbers, phone numbers), and prompt injection attempts before any AI invocation.
- **Server-Only Secrets**: `GEMINI_API_KEY` is read exclusively in `server/services/geminiService.ts` and never exposed to the client bundle.
- **Hardened Express Server**: `helmet` CSP & security headers, `zod` input validation, `16kb` JSON payload cap, sliding-window rate limiting, and `https:`-only official portal verification.

---

## Quick Start

```bash
npm install
cp .env.example .env   # Optional: add GEMINI_API_KEY for live Gemini synthesis
npm run dev            # Runs Express API (:8787) + Vite React UI (:5173)
```

### Verification Commands

```bash
npm run typecheck      # Strict TypeScript checks (client + server)
npm run lint           # ESLint + jsx-a11y strict accessibility checks
npm test               # Vitest unit, API, E2E journey, and vitest-axe WCAG AA tests
npm run build          # Production build (dist/ + dist-server/)
```
