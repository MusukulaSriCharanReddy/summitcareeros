import type { StrategistResult } from '../../types/career.ts';
import { Badge } from '../ui/Badge.tsx';
import { Card } from '../ui/Card.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

/** Props for the Tab 4 Build & Showcase projects view. */
export interface BuildTabProps {
  strategist: StrategistResult;
}

/** Tab 4: Three hands-on Beginner, Intermediate, and Advanced portfolio projects with steps. */
export function BuildTab({ strategist }: BuildTabProps) {
  return (
    <div className="space-y-5">
      <SectionHeader
        title="Build & showcase projects"
        description="Three practical projects from beginner to advanced. Real work speaks louder than certificates."
      />

      <div className="space-y-5">
        {strategist.projects.map((project, idx) => (
          <Card key={`${project.title}-${idx}`} as="article" className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Badge tone="sky" mono>
                  Project 0{idx + 1}
                </Badge>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-700">{project.level}</span>
                {project.skills.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{project.skills.join(', ')}</span>
                  </>
                )}
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{project.title}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{project.description}</p>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-500">Step-by-step build guide</h4>
              <ol className="space-y-2">
                {project.steps.map((step, sIdx) => (
                  <li key={sIdx} className="flex items-start gap-2.5 text-sm text-slate-800">
                    <span className="font-mono tabular-nums text-xs text-sky-700 font-semibold mt-0.5 shrink-0">
                      {sIdx + 1}.
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200/70 text-sm text-slate-800 leading-relaxed">
              <span className="font-semibold text-sky-900">GitHub showcase tip: </span>
              {project.showcase}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
