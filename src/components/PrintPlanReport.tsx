import { OPPORTUNITIES_BY_ID, RESOURCES_BY_ID } from '../data/catalog.ts';
import type { CareerPlan, UserProfile } from '../types/career.ts';
import { MountainPeakLogo } from './Header.tsx';

/** Props for the print-only Save as PDF summary report. */
export interface PrintPlanReportProps {
  profile: UserProfile;
  plan: CareerPlan;
}

/** Print-only comprehensive report rendered when exporting via window.print(). */
export function PrintPlanReport({ profile, plan }: PrintPlanReportProps) {
  const { strategist, scoutCoach } = plan;

  return (
    <div className="hidden print-only space-y-8 text-slate-900">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-300">
        <MountainPeakLogo className="w-5 h-5" />
        <span className="font-display font-semibold text-base">
          Summit · AI Career OS — Personal Plan for {profile.name}
        </span>
      </div>

      <section className="space-y-3 print-break-avoid">
        <h2 className="text-lg font-semibold">1. Career Options</h2>
        {strategist.careers.map((c) => (
          <div key={c.title} className="p-3 border border-slate-200 rounded-lg space-y-1">
            <div className="font-semibold text-sm">
              {c.title} ({c.fit}% fit · {c.type})
            </div>
            <p className="text-xs text-slate-700">{c.why}</p>
            <p className="text-xs text-slate-600">
              Entry: {c.entry_route} | Salary: {c.salary_india}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-3 print-break-avoid">
        <h2 className="text-lg font-semibold">2. 4-Phase Roadmap</h2>
        {strategist.roadmap.map((p, i) => (
          <div key={i} className="p-3 border border-slate-200 rounded-lg space-y-1">
            <div className="font-semibold text-sm">
              {p.phase} ({p.timeframe})
            </div>
            <ul className="list-disc pl-5 text-xs space-y-0.5">
              {p.goals.map((g, gi) => (
                <li key={gi}>{g}</li>
              ))}
            </ul>
            <div className="text-xs font-medium">Milestone: {p.milestone}</div>
          </div>
        ))}
      </section>

      <section className="space-y-2 print-break-avoid">
        <h2 className="text-lg font-semibold">3. Skills & Verified Resources</h2>
        {strategist.skills.map((s) => (
          <div key={s.name} className="text-xs">
            <strong>{s.name}</strong> ({s.current}/5 → {s.target}/5, {s.priority}):{' '}
            {s.resource_ids
              .map((id) => RESOURCES_BY_ID[id])
              .filter(Boolean)
              .map((r) => `${r.title} (${r.url})`)
              .join(', ')}
          </div>
        ))}
      </section>

      <section className="space-y-2 print-break-avoid">
        <h2 className="text-lg font-semibold">4. Recommended Projects</h2>
        {strategist.projects.map((proj) => (
          <div
            key={proj.title}
            className="p-3 border border-slate-200 rounded-lg text-xs space-y-1"
          >
            <div className="font-semibold">
              {proj.title} ({proj.level})
            </div>
            <p>{proj.description}</p>
            <p>Showcase: {proj.showcase}</p>
          </div>
        ))}
      </section>

      <section className="space-y-2 print-break-avoid">
        <h2 className="text-lg font-semibold">5. Verified Opportunities</h2>
        {scoutCoach.opportunities.map((o) => {
          const cat = OPPORTUNITIES_BY_ID[o.id];
          if (!cat) return null;
          return (
            <div key={o.id} className="text-xs">
              <strong>{cat.name}</strong> ({cat.url}) — {o.why} First step: {o.action}
            </div>
          );
        })}
      </section>

      <section className="space-y-2 print-break-avoid">
        <h2 className="text-lg font-semibold">6. This Week’s 5-Task Plan</h2>
        <ul className="list-disc pl-5 text-xs space-y-1">
          {scoutCoach.weekly_plan.map((w, i) => (
            <li key={i}>
              {w.task} ({w.pillar} · {w.effort})
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
