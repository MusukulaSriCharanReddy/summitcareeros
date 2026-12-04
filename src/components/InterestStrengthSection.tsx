import { HOURS_OPTIONS, INTEREST_OPTIONS, STRENGTH_OPTIONS } from '../data/catalog.ts';
import type { UserProfile } from '../types/career.ts';

/** Props for Section 2 of the onboarding form (Interests, Strengths, Hobbies, Skills, Goal, Hours). */
export interface InterestStrengthSectionProps {
  profile: UserProfile;
  onUpdate: (patch: Partial<UserProfile>) => void;
  interestsError?: string | null;
}

function toggleItem(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

/** Captures multi-select interests/strengths, hobbies, existing skills, career goal, and weekly hours. */
export function InterestStrengthSection({
  profile,
  onUpdate,
  interestsError,
}: InterestStrengthSectionProps) {
  return (
    <section className="space-y-7">
      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">2. Interests & strengths</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Pick as many areas as genuinely appeal to you.
          </p>
        </div>

        <div className="space-y-2">
          <span id="interests-group-label" className="block text-sm font-medium text-slate-700">
            Areas of interest <span className="text-sky-600" aria-hidden="true">*</span>
          </span>
          <div
            role="group"
            aria-labelledby="interests-group-label"
            aria-describedby={interestsError ? 'interests-error' : undefined}
            className="flex flex-wrap gap-2"
          >
            {INTEREST_OPTIONS.map((interest) => {
              const selected = profile.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => onUpdate({ interests: toggleItem(profile.interests, interest) })}
                  aria-pressed={selected}
                  className={`px-3.5 py-2 text-sm rounded-xl border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                    selected
                      ? 'bg-sky-50 text-sky-800 border-sky-300 font-medium'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
          {interestsError && (
            <p id="interests-error" role="alert" className="text-xs text-rose-700">
              {interestsError}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <span id="strengths-group-label" className="block text-sm font-medium text-slate-700">
          Your natural strengths
        </span>
        <div role="group" aria-labelledby="strengths-group-label" className="flex flex-wrap gap-2">
          {STRENGTH_OPTIONS.map((strength) => {
            const selected = profile.strengths.includes(strength);
            return (
              <button
                key={strength}
                type="button"
                onClick={() => onUpdate({ strengths: toggleItem(profile.strengths, strength) })}
                aria-pressed={selected}
                className={`px-3.5 py-2 text-sm rounded-xl border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  selected
                    ? 'bg-sky-50 text-sky-800 border-sky-300 font-medium'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {strength}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label htmlFor="subjects-hobbies" className="block text-sm font-medium text-slate-700">
            Favourite subjects or hobbies
          </label>
          <input
            id="subjects-hobbies"
            type="text"
            value={profile.subjectsHobbies}
            onChange={(e) => onUpdate({ subjectsHobbies: e.target.value })}
            placeholder="e.g., Maths, computers, drawing, cricket"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="existing-skills" className="block text-sm font-medium text-slate-700">
            Skills you already have
          </label>
          <input
            id="existing-skills"
            type="text"
            value={profile.existingSkills}
            onChange={(e) => onUpdate({ existingSkills: e.target.value })}
            placeholder="e.g., Basic Python, Excel, video editing, or None yet"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="sm:col-span-2 space-y-1.5">
          <label htmlFor="dream-goal" className="block text-sm font-medium text-slate-700">
            Dream or career goal
          </label>
          <input
            id="dream-goal"
            type="text"
            value={profile.dreamGoal}
            onChange={(e) => onUpdate({ dreamGoal: e.target.value })}
            placeholder="Not sure yet? That's okay"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <span id="hours-group-label" className="block text-sm font-medium text-slate-700">
            Hours per week
          </span>
          <div
            role="group"
            aria-labelledby="hours-group-label"
            className="grid grid-cols-5 gap-1.5 p-1 bg-slate-100/80 rounded-xl"
          >
            {HOURS_OPTIONS.map((hrs) => {
              const active = profile.hoursPerWeek === hrs;
              return (
                <button
                  key={hrs}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ hoursPerWeek: hrs })}
                  className={`py-2 text-xs font-mono tabular-nums font-medium rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-sky-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {hrs}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
