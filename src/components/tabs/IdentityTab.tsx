import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ScoutCoachResult } from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { CopyButton } from '../ui/CopyButton.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

/** Props for the Tab 6 Professional Identity view. */
export interface IdentityTabProps {
  scoutCoach: ScoutCoachResult;
}

/** Tab 6: Copy-ready headline, About summary, resume bullets, portfolio outline, and interview Q&As. */
export function IdentityTab({ scoutCoach }: IdentityTabProps) {
  const [openQuestionIdx, setOpenQuestionIdx] = useState<number | null>(0);
  const { identity, interview } = scoutCoach;

  const bulletsCopyText = identity.resume_bullets.map((b) => `• ${b}`).join('\n');
  const portfolioCopyText = identity.portfolio_sections
    .map((section, idx) => `${idx + 1}. ${section}`)
    .join('\n');

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <SectionHeader
          title="Your professional identity"
          description="Honest, stage-appropriate wording you can copy into LinkedIn, GitHub, or your first resume."
        />

        <Card as="div" className="space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-sm font-semibold text-slate-900">Headline</h3>
            <CopyButton text={identity.headline} ariaLabel="Copy headline" />
          </div>
          <p className="text-base font-medium text-slate-900 leading-relaxed">
            {identity.headline}
          </p>
        </Card>

        <Card as="div" className="space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-sm font-semibold text-slate-900">About summary</h3>
            <CopyButton text={identity.about} ariaLabel="Copy about summary" />
          </div>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {identity.about}
          </p>
        </Card>

        <Card as="div" className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-sm font-semibold text-slate-900">Resume / bio bullets</h3>
            <CopyButton text={bulletsCopyText} ariaLabel="Copy resume bullets" />
          </div>
          <ul className="space-y-2.5">
            {identity.resume_bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <span className="text-sky-600 mt-1 shrink-0">•</span>
                <span className="leading-relaxed">{bullet}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card as="div" className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-sm font-semibold text-slate-900">Portfolio & GitHub sections</h3>
            <CopyButton text={portfolioCopyText} ariaLabel="Copy portfolio sections" />
          </div>
          <ol className="space-y-2">
            {identity.portfolio_sections.map((section, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <span className="font-mono tabular-nums text-xs font-semibold text-sky-700 mt-0.5 shrink-0">
                  0{idx + 1}.
                </span>
                <span className="leading-relaxed">{section}</span>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      <Card className="space-y-4">
        <SectionHeader
          size="lg"
          title="Interview & admission Q&A prep"
          description="Click any question to read a practical answering tip."
        />

        <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
          {interview.map((item, idx) => {
            const isOpen = openQuestionIdx === idx;
            const panelId = `interview-tip-${idx}`;
            return (
              <div key={idx} className="bg-white">
                <button
                  type="button"
                  onClick={() => setOpenQuestionIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/90 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-medium text-slate-900">
                    <span className="font-mono tabular-nums text-xs text-slate-400 mr-2">
                      Q{idx + 1}
                    </span>
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-sky-600' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="px-4 pb-4 pt-1 text-sm text-slate-700 leading-relaxed bg-sky-50/40"
                  >
                    <span className="font-medium text-sky-900">Tip: </span>
                    {item.tip}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
