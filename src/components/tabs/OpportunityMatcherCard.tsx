import { AlertCircle, Loader2, Mail, RefreshCw } from 'lucide-react';
import { useOpportunityMatch } from '../../hooks/useOpportunityMatch.ts';
import { buildApplicationEmail, buildGmailComposeUrl } from '../../lib/links.ts';
import type { StrategistResult, UserProfile } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { CopyButton } from '../ui/CopyButton.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

/** Props for the Tab 7 AI Opportunity Matcher card. */
export interface OpportunityMatcherCardProps {
  profile: UserProfile;
  strategist: StrategistResult;
}

/** Evaluates a pasted internship, scholarship, hackathon, or job description against the student profile. */
export function OpportunityMatcherCard({ profile, strategist }: OpportunityMatcherCardProps) {
  const { opportunityText, setOpportunityText, matchResult, matching, matchError, runMatch } =
    useOpportunityMatch({ profile, strategist });

  return (
    <Card className="space-y-5">
      <SectionHeader
        title="Match me to an opportunity"
        description="Paste any internship, job, scholarship, or hackathon description. Summit will score your match, highlight gaps, and draft honest resume bullets and a cover note."
      />

      <div className="space-y-3">
        <label htmlFor="opportunity-description-input" className="sr-only">
          Paste internship, job, scholarship, or hackathon description
        </label>
        <textarea
          id="opportunity-description-input"
          rows={5}
          value={opportunityText}
          onChange={(e) => setOpportunityText(e.target.value)}
          aria-invalid={Boolean(matchError)}
          aria-describedby={matchError ? 'opportunity-match-error' : undefined}
          placeholder="Paste the opportunity description, requirements, or problem statement here..."
          className="w-full px-4 py-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-colors resize-y"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Honest check — Summit will never invent fake experience.
          </span>
          <button
            type="button"
            onClick={() => void runMatch()}
            disabled={matching}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-sky-600 rounded-xl hover:bg-sky-700 disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {matching && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{matching ? 'Checking match...' : 'Check my match'}</span>
          </button>
        </div>
      </div>

      {matchError && (
        <div
          id="opportunity-match-error"
          role="alert"
          className="p-4 rounded-xl bg-rose-50/80 border border-rose-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-2 text-sm text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{matchError}</span>
          </div>
          <button
            type="button"
            onClick={() => void runMatch()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer shrink-0 self-start sm:self-center"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Try again</span>
          </button>
        </div>
      )}

      {matchResult && (
        <div className="pt-5 border-t border-slate-100 space-y-6">
          <div className="p-5 rounded-xl bg-sky-50/70 border border-sky-200/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-medium text-sky-800">Honest verdict</div>
              <p className="text-sm text-slate-900 leading-relaxed">{matchResult.verdict}</p>
            </div>
            <div className="sm:text-right shrink-0">
              <div className="text-3xl font-mono tabular-nums font-semibold text-sky-700">
                {matchResult.match_score}%
              </div>
              <div className="text-xs text-slate-500">Match score</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">Matched skills</h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {matchResult.matched_skills.length > 0 ? (
                  matchResult.matched_skills.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-600">+</span>
                      <span>{s}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-slate-500">Still building baseline skills for this role.</li>
                )}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">Missing skills to build</h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {matchResult.missing_skills.length > 0 ? (
                  matchResult.missing_skills.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-600">–</span>
                      <span>{s}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-slate-500">No major gaps detected.</li>
                )}
              </ul>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-slate-900">4 tailored resume bullets</h3>
              <CopyButton
                text={matchResult.tailored_bullets.map((b) => `• ${b}`).join('\n')}
                ariaLabel="Copy tailored resume bullets"
              />
            </div>
            <ul className="space-y-2 text-sm text-slate-700">
              {matchResult.tailored_bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-sky-600 mt-0.5">•</span>
                  <span className="leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-slate-900">Cover note draft</h3>
              <CopyButton text={matchResult.cover_note} ariaLabel="Copy cover note draft" />
            </div>
            <p className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/70 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {matchResult.cover_note}
            </p>
            {(() => {
              const email = buildApplicationEmail({
                name: profile.name,
                role: strategist.chosen_career,
                coverNote: matchResult.cover_note,
                bullets: matchResult.tailored_bullets,
              });
              return (
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <a
                    href={buildGmailComposeUrl(email.subject, email.body)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 self-start"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Draft application email in Gmail</span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  <span className="text-xs text-slate-500">
                    Opens a ready-to-edit draft. Nothing is sent until you review it and press Send.
                  </span>
                </div>
              );
            })()}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Preparation plan</h3>
            <ol className="space-y-1.5 text-sm text-slate-700">
              {matchResult.prep_plan.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-sky-700 mt-0.5">
                    {i + 1}.
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </Card>
  );
}
