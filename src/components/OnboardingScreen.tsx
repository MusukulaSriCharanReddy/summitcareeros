import { useState, type FormEvent } from 'react';
import { ArrowRight, UserCheck } from 'lucide-react';
import { SAMPLE_STUDENT_PROFILE, STAGES } from '../data/catalog.ts';
import type {
  AcademicMarks,
  RiasecAnswer,
  RiasecKey,
  StageId,
  UserProfile,
} from '../types/career.ts';
import { MountainPeakLogo } from './Header.tsx';
import { RidgelineHero } from './RidgelineHero.tsx';
import { InterestStrengthSection } from './InterestStrengthSection.tsx';
import { RiasecCheckSection } from './RiasecCheckSection.tsx';
import { SubjectMarksSection } from './SubjectMarksSection.tsx';

/** Props for Screen 1 student onboarding form. */
export interface OnboardingScreenProps {
  initialProfile: UserProfile;
  onSubmit: (profile: UserProfile) => void;
}

/** Screen 1: Single-card onboarding form with sample student prefill, subject marks, and RIASEC check. */
export function OnboardingScreen({ initialProfile, onSubmit }: OnboardingScreenProps) {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [nameError, setNameError] = useState<string | null>(null);
  const [interestsError, setInterestsError] = useState<string | null>(null);
  const [marksError, setMarksError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sampleLoaded, setSampleLoaded] = useState(false);
  const [marksResetKey, setMarksResetKey] = useState(0);

  const selectedStageObj = STAGES.find((s) => s.id === profile.stage) ?? STAGES[0];

  const handleUpdate = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    if (patch.name !== undefined && patch.name.trim()) {
      setNameError(null);
    }
    if (patch.interests !== undefined && patch.interests.length > 0) {
      setInterestsError(null);
    }
  };

  const handleStageSelect = (nextStage: StageId) => {
    if (nextStage === profile.stage) return;
    setProfile((prev) => {
      const { marks: _dropped, ...rest } = prev;
      return { ...rest, stage: nextStage };
    });
    setMarksError(null);
    setMarksResetKey((k) => k + 1);
  };

  const handleMarksChange = (marks: AcademicMarks | undefined, error: string | null) => {
    setProfile((prev) => {
      if (!marks) {
        const { marks: _dropped, ...rest } = prev;
        return rest;
      }
      return { ...prev, marks };
    });
    setMarksError(error);
    if (!error && validationError && validationError.includes('mark')) {
      setValidationError(null);
    }
  };

  const handleLoadSample = () => {
    setProfile({
      ...SAMPLE_STUDENT_PROFILE,
      interests: [...SAMPLE_STUDENT_PROFILE.interests],
      strengths: [...SAMPLE_STUDENT_PROFILE.strengths],
      riasec: { ...SAMPLE_STUDENT_PROFILE.riasec },
      marks: SAMPLE_STUDENT_PROFILE.marks
        ? {
            ...SAMPLE_STUDENT_PROFILE.marks,
            subjects: SAMPLE_STUDENT_PROFILE.marks.subjects.map((s) => ({ ...s })),
          }
        : undefined,
    });
    setNameError(null);
    setInterestsError(null);
    setMarksError(null);
    setValidationError(null);
    setSampleLoaded(true);
    setMarksResetKey((k) => k + 1);
  };

  const handleRiasecChange = (key: RiasecKey, answer: RiasecAnswer) => {
    setProfile((prev) => ({
      ...prev,
      riasec: { ...prev.riasec, [key]: answer },
    }));
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = profile.name.trim();
    const nextNameError = !trimmedName
      ? 'Please enter your name so Summit can personalize your Career OS.'
      : null;
    const nextInterestsError =
      profile.interests.length === 0
        ? 'Pick at least one interest area that sounds curious to you.'
        : null;

    setNameError(nextNameError);
    setInterestsError(nextInterestsError);

    if (nextNameError || nextInterestsError || marksError) {
      setValidationError(nextNameError ?? marksError ?? nextInterestsError);
      return;
    }

    setValidationError(null);
    onSubmit({
      ...profile,
      name: trimmedName,
      details: profile.details.trim(),
      location: profile.location.trim(),
      subjectsHobbies: profile.subjectsHobbies.trim(),
      existingSkills: profile.existingSkills.trim(),
      dreamGoal: profile.dreamGoal.trim(),
    });
  };

  return (
    <>
    <RidgelineHero />
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-sm font-medium text-sky-700">
            <MountainPeakLogo className="w-5 h-5" />
            <span>From career confusion to career clarity</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Tell Summit about where you are today
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Share a few honest details about your studies, interests, and time. Summit builds a
            practical, India-ready career plan you can edit and follow at your own pace.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-sky-700 bg-sky-50 border border-sky-200/80 rounded-xl hover:bg-sky-100/80 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-end focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <UserCheck className="w-4 h-4" aria-hidden="true" />
          <span>Try the Class 10 sample student</span>
        </button>
      </div>

      {sampleLoaded && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-sky-50/90 border border-sky-200/70 text-sm text-sky-900 flex items-center justify-between gap-4">
          <span>
            Loaded sample profile: <strong>Ravi</strong> (Class 10, SSC 82%, Hyderabad). Feel free
            to edit anything or build the Career OS right away.
          </span>
        </div>
      )}

      <form
        noValidate
        onSubmit={handleFormSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-6 sm:p-10 space-y-10"
      >
        <section className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">1. About you</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Used to match streams, degrees, entrance exams, and opportunities to your stage.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="student-name" className="block text-sm font-medium text-slate-700">
                Your name <span className="text-sky-600" aria-hidden="true">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                required
                aria-required="true"
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'student-name-error' : undefined}
                value={profile.name}
                onChange={(e) => handleUpdate({ name: e.target.value })}
                placeholder="e.g., Ravi, Ananya, Kabir"
                className={`w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
                  nameError
                    ? 'border-rose-400 focus:ring-rose-500/30 focus:border-rose-500'
                    : 'border-slate-200 focus:ring-sky-500/30 focus:border-sky-500'
                }`}
              />
              {nameError && (
                <p id="student-name-error" role="alert" className="text-xs text-rose-700">
                  {nameError}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="student-location"
                className="block text-sm font-medium text-slate-700"
              >
                City / State
              </label>
              <input
                id="student-location"
                type="text"
                value={profile.location}
                onChange={(e) => handleUpdate({ location: e.target.value })}
                placeholder="e.g., Hyderabad, Telangana"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span id="stage-group-label" className="block text-sm font-medium text-slate-700">
              Current stage <span className="text-sky-600" aria-hidden="true">*</span>
            </span>
            <div role="group" aria-labelledby="stage-group-label" className="flex flex-wrap gap-2">
              {STAGES.map((stage) => {
                const active = profile.stage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleStageSelect(stage.id)}
                    className={`px-3.5 py-2 text-sm font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                      active
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {stage.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="student-details" className="block text-sm font-medium text-slate-700">
              Education or work details (board, stream, degree, marks)
            </label>
            <input
              id="student-details"
              type="text"
              value={profile.details}
              onChange={(e) => handleUpdate({ details: e.target.value })}
              placeholder={selectedStageObj.detailsPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-colors"
            />
          </div>

          <SubjectMarksSection
            key={`${profile.stage}-${marksResetKey}`}
            stage={profile.stage}
            initialMarks={profile.marks}
            onMarksChange={handleMarksChange}
          />
        </section>

        <hr className="border-slate-100" />

        <InterestStrengthSection
          profile={profile}
          onUpdate={handleUpdate}
          interestsError={interestsError}
        />

        <hr className="border-slate-100" />

        <RiasecCheckSection riasec={profile.riasec} onChange={handleRiasecChange} />

        {validationError && (
          <div
            id="onboarding-validation-error"
            role="alert"
            className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900"
          >
            {validationError}
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-xs text-slate-500">
            Saved privately in your browser. You can change your path anytime.
          </p>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <span>Build my Career OS</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </main>
    </>
  );
}
