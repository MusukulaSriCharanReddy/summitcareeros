import { AlertCircle, Loader2, MessageCircle, Square, Users, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CLIENT_API_ROUTES } from '../../lib/constants.ts';
import { postJson } from '../../lib/http.ts';
import type { ParentLanguage, ParentSummary, StrategistResult, UserProfile } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { CopyButton } from '../ui/CopyButton.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

const LANGUAGES: { id: ParentLanguage; label: string; speech: string }[] = [
  { id: 'te', label: 'తెలుగు (Telugu)', speech: 'te' },
  { id: 'hi', label: 'हिन्दी (Hindi)', speech: 'hi' },
  { id: 'en', label: 'English', speech: 'en' },
];

/** Section headings shown in the parent's own language. */
export const PARENT_HEADINGS: Record<
  ParentLanguage,
  { found: string; why: string; steps: string; time: string; ask: string }
> = {
  en: {
    found: 'What we noticed',
    why: 'Why this path',
    steps: 'Next steps',
    time: 'Time and money',
    ask: 'Questions to ask a teacher',
  },
  te: {
    found: 'మేము గమనించింది',
    why: 'ఈ దారి ఎందుకు',
    steps: 'తదుపరి అడుగులు',
    time: 'సమయం మరియు ఖర్చు',
    ask: 'టీచర్‌ను అడగాల్సిన ప్రశ్నలు',
  },
  hi: {
    found: 'हमने क्या देखा',
    why: 'यह रास्ता क्यों',
    steps: 'अगले कदम',
    time: 'समय और खर्च',
    ask: 'शिक्षक से पूछने वाले सवाल',
  },
};

/** Joins the explanation into one plain text block for copying, sharing and reading aloud. */
export function parentSummaryText(s: ParentSummary): string {
  const h = PARENT_HEADINGS[s.language];
  return [
    s.headline,
    `${h.found}: ${s.what_we_found}`,
    `${h.why}: ${s.why_this_path}`,
    `${h.steps}:`,
    ...s.next_steps.map((step, i) => `${i + 1}. ${step}`),
    `${h.time}: ${s.time_and_money}`,
    s.reassurance,
    `${h.ask}:`,
    ...s.questions_to_ask.map((q, i) => `${i + 1}. ${q}`),
  ]
    .filter((line) => line.trim().length > 0)
    .join('\n');
}

function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function findVoice(lang: string): SpeechSynthesisVoice | undefined {
  if (!speechSupported()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith(`${lang}-in`)) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(lang))
  );
}

/** "Explain to my parents": the plan in simple Telugu, Hindi or English, with read-aloud. */
export function ParentViewCard({ profile, strategist }: { profile: UserProfile; strategist: StrategistResult }) {
  const [language, setLanguage] = useState<ParentLanguage>('te');
  const [results, setResults] = useState<Partial<Record<ParentLanguage, ParentSummary>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const inFlight = useRef(false);

  const result = results[language];

  useEffect(() => {
    return () => {
      if (speechSupported()) window.speechSynthesis.cancel();
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    if (speechSupported()) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const explain = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      const data = await postJson<ParentSummary>(
        CLIENT_API_ROUTES.parent,
        { profile, strategist, language },
        'The explanation could not be made right now. Please try again.'
      );
      setResults((prev) => ({ ...prev, [language]: data }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, [profile, strategist, language]);

  const readAloud = useCallback(() => {
    if (!result) return;
    if (!speechSupported()) {
      setVoiceNote('This browser cannot read aloud. Please read it to your parents, or try Chrome on a phone.');
      return;
    }
    const speechLang = LANGUAGES.find((l) => l.id === language)?.speech ?? 'en';
    const voice = findVoice(speechLang);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(parentSummaryText(result));
    utterance.lang = voice?.lang ?? `${speechLang}-IN`;
    if (voice) utterance.voice = voice;
    utterance.rate = 0.85;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setVoiceNote(
      voice
        ? null
        : 'This device may not have a voice for this language. If you hear nothing, add one in your phone settings (Text-to-speech) or read it aloud.'
    );
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [result, language]);

  const chooseLanguage = (id: ParentLanguage) => {
    stopSpeaking();
    setVoiceNote(null);
    setLanguage(id);
  };

  const h = PARENT_HEADINGS[language];
  const shareText = result ? parentSummaryText(result) : '';

  return (
    <Card className="space-y-5">
      <SectionHeader
        title="Explain to my parents"
        description="This plan in simple Telugu, Hindi or English, for parents who did not get the chance to study much. They can listen to it too."
      />

      <div role="group" aria-label="Language for parents" className="flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => chooseLanguage(l.id)}
            aria-pressed={language === l.id}
            className={`px-3.5 py-2 text-sm rounded-lg border cursor-pointer transition-colors ${
              language === l.id
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {l.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => void explain()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Users className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{loading ? 'Writing…' : result ? 'Write again' : 'Explain the plan'}</span>
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p role="alert" className="flex items-start gap-2 text-sm text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {error}
          </p>
        )}
        {result && (
          <div lang={language} className="space-y-4 text-[15px] leading-relaxed text-slate-800">
            <p className="text-lg font-semibold text-slate-900">{result.headline}</p>
            <div>
              <h3 className="text-sm font-semibold text-sky-700">{h.found}</h3>
              <p>{result.what_we_found}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-sky-700">{h.why}</h3>
              <p>{result.why_this_path}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-sky-700">{h.steps}</h3>
              <ol className="list-decimal pl-5 space-y-1">
                {result.next_steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-sky-700">{h.time}</h3>
              <p>{result.time_and_money}</p>
            </div>
            <p className="p-3 rounded-xl bg-sky-50 border border-sky-200">{result.reassurance}</p>
            <div>
              <h3 className="text-sm font-semibold text-sky-700">{h.ask}</h3>
              <ol className="list-decimal pl-5 space-y-1">
                {result.questions_to_ask.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ol>
            </div>

            <div lang="en" className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              {speaking ? (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <Square className="w-4 h-4" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={readAloud}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Read aloud</span>
                </button>
              )}
              <CopyButton text={shareText} label="Copy" ariaLabel="Copy the explanation for parents" />
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText.slice(0, 1500))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send on WhatsApp</span>
                <span className="sr-only">(opens in a new tab; you choose who to send it to)</span>
              </a>
            </div>
            {voiceNote && (
              <p lang="en" className="text-xs text-amber-700">
                {voiceNote}
              </p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
