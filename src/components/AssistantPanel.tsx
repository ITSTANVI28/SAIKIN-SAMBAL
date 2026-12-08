import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  FileText,
  ListChecks,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext.js';
import { askAssistant } from '../services/apiClient.js';
import type { AssistantStructuredResponse, BeneficiaryRole } from '../../shared/types.js';

interface AssistantPanelProps {
  readonly onOpenSchemeId: (schemeId: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function AssistantPanel({ onOpenSchemeId }: AssistantPanelProps) {
  const { language, simpleLanguage, t, announce } = useAccessibility();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<BeneficiaryRole | 'all'>('all');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AssistantStructuredResponse | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const speechInputSupported = getSpeechRecognitionCtor() !== null;
  const speechOutputSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (speechOutputSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechOutputSupported]);

  const stopReading = () => {
    if (speechOutputSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleReadAloud = () => {
    if (!speechOutputSupported || !response) {
      return;
    }
    if (isSpeaking) {
      stopReading();
      return;
    }

    const spokenText = [
      response.summary,
      response.eligibilitySummary,
      response.nextSteps.join('. '),
    ]
      .filter(Boolean)
      .join('. ');

    const utterance = new SpeechSynthesisUtterance(spokenText);
    const langMap = {
      en: 'en-IN',
      hi: 'hi-IN',
      mr: 'mr-IN',
      ta: 'ta-IN',
    } as const;
    utterance.lang = langMap[language];
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceInput = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || isListening) {
      return;
    }
    const recognition = new Ctor();
    const langMap = {
      en: 'en-IN',
      hi: 'hi-IN',
      mr: 'mr-IN',
      ta: 'ta-IN',
    } as const;
    recognition.lang = langMap[language];
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setQuery(transcript);
        announce('Voice question captured.');
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const submitQuery = async (textToAsk: string) => {
    const trimmed = textToAsk.trim();
    if (!trimmed) {
      return;
    }
    stopReading();
    setLoading(true);
    const result = await askAssistant({
      query: trimmed,
      language,
      role,
      simpleLanguage,
    });
    setResponse(result);
    setLoading(false);
    announce(
      result.mode === 'safety-refusal'
        ? t.assistant.modeSafety
        : `Guidance ready: ${result.summary.slice(0, 100)}`,
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuery(query);
  };

  const roleKeys: readonly (BeneficiaryRole | 'all')[] = [
    'all',
    'serving_family',
    'esm',
    'veer_nari',
    'dependent_child',
    'dependent_parent',
  ];

  return (
    <section
      id="panel-assistant"
      role="tabpanel"
      aria-labelledby="tab-assistant"
      className="space-y-6"
    >
      <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{t.assistant.heading}</h2>
            <p className="hc-muted mt-1 max-w-3xl text-sm text-slate-600">
              {t.assistant.subheading}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Gemini Grounded RAG
          </span>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-[1fr_240px]">
            <div>
              <label
                htmlFor="welfare-query-input"
                className="block text-sm font-semibold text-slate-800"
              >
                {t.assistant.inputLabel}
              </label>
              <textarea
                id="welfare-query-input"
                rows={3}
                maxLength={600}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.assistant.inputPlaceholder}
                className="hc-surface-alt mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="assistant-role-select"
                className="block text-sm font-semibold text-slate-800"
              >
                {t.schemes.roleLabel}
              </label>
              <select
                id="assistant-role-select"
                value={role}
                onChange={(e) => setRole(e.target.value as BeneficiaryRole | 'all')}
                className="hc-surface-alt mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
              >
                {roleKeys.map((key) => (
                  <option key={key} value={key}>
                    {t.roles[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading || query.trim().length < 2}
              className="hc-accent-btn inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? t.assistant.askingButton : t.assistant.askButton}</span>
            </button>

            {speechInputSupported && (
              <button
                type="button"
                onClick={handleVoiceInput}
                disabled={isListening}
                aria-pressed={isListening}
                className="hc-surface-alt inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {isListening ? (
                  <MicOff className="h-4 w-4 text-rose-600" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4 text-amber-600" aria-hidden="true" />
                )}
                <span>
                  {isListening ? t.assistant.voiceListening : t.assistant.voiceInputButton}
                </span>
              </button>
            )}
          </div>
        </form>

        {/* Quick-Access Prompts */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="hc-muted text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.assistant.quickPromptsLabel}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {t.quickPrompts.map((promptText) => (
              <button
                key={promptText}
                type="button"
                onClick={() => {
                  setQuery(promptText);
                  void submitQuery(promptText);
                }}
                className="hc-surface-alt rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:border-amber-400 hover:bg-amber-50"
              >
                {promptText}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Structured AI Response Area */}
      {response && (
        <article
          aria-live="polite"
          className={`hc-surface rounded-2xl border p-6 shadow-sm ${
            response.mode === 'safety-refusal'
              ? 'border-rose-300 bg-rose-50'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2">
              {response.mode === 'safety-refusal' ? (
                <AlertTriangle className="h-5 w-5 text-rose-700" aria-hidden="true" />
              ) : (
                <CheckCircle className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              )}
              <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                {response.mode === 'gemini'
                  ? t.assistant.modeGemini
                  : response.mode === 'safety-refusal'
                    ? t.assistant.modeSafety
                    : t.assistant.modeGrounded}
              </span>
            </div>

            {speechOutputSupported && (
              <button
                type="button"
                onClick={handleReadAloud}
                aria-pressed={isSpeaking}
                className="hc-surface-alt inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {isSpeaking ? (
                  <VolumeX className="h-4 w-4 text-rose-600" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
                )}
                <span>
                  {isSpeaking ? t.assistant.stopAudioButton : t.assistant.listenButton}
                </span>
              </button>
            )}
          </div>

          <div className="mt-4 space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">{t.assistant.summaryTitle}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-800">{response.summary}</p>
            </div>

            {response.eligibilitySummary && (
              <div className="hc-surface-alt rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-bold text-slate-900">
                  {t.assistant.eligibilityTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-700">{response.eligibilitySummary}</p>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {response.requiredDocuments.length > 0 && (
                <div className="hc-surface-alt rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <FileText className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    {t.assistant.documentsTitle}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {response.requiredDocuments.map((doc) => (
                      <li key={doc}>{doc}</li>
                    ))}
                  </ul>
                </div>
              )}

              {response.nextSteps.length > 0 && (
                <div className="hc-surface-alt rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <ListChecks className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    {t.assistant.nextStepsTitle}
                  </h3>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-700">
                    {response.nextSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>

            {response.citations.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-slate-900">{t.assistant.sourcesTitle}</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {response.citations.map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hc-link inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:border-amber-500 hover:bg-amber-50"
                      >
                        <span>{source.label}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {response.relatedSchemes.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {t.assistant.relatedSchemesTitle}
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {response.relatedSchemes.map((scheme) => (
                    <button
                      key={scheme.id}
                      type="button"
                      onClick={() => onOpenSchemeId(scheme.id)}
                      className="hc-surface-alt rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
                    >
                      {scheme.title[language]} →
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="hc-muted border-t border-slate-200 pt-3 text-xs text-slate-600">
              {response.safetyNotice}
            </p>
          </div>
        </article>
      )}
    </section>
  );
}
