import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { GradeConverter } from './GradeConverter.tsx';
import {
  CLASS10_FIXED_SUBJECTS,
  CLASS10_SECOND_LANGUAGE_DEFAULT,
  INTER_STREAMS,
  INTER_STREAM_SUBJECTS,
  MAX_COLLEGE_CORE_SUBJECTS,
  findSubjectScore,
  roundAcademicNumber,
  stageSupportsSubjectMarks,
  validateCgpaInput,
  validateSubjectScoreInput,
} from '../lib/marks.ts';
import type { AcademicMarks, InterStreamId, StageId, SubjectMark } from '../types/career.ts';

/** Props for the optional stage-adaptive Subject-wise marks onboarding section. */
export interface SubjectMarksSectionProps {
  stage: StageId;
  initialMarks?: AcademicMarks;
  onMarksChange: (marks: AcademicMarks | undefined, error: string | null) => void;
}

interface CollegeRowDraft {
  subject: string;
  score: string;
}

interface MarksDraft {
  stream: InterStreamId;
  cgpa: string;
  scoresBySubject: Record<string, string>;
  secondLanguageName: string;
  secondLanguageScore: string;
  collegeRows: CollegeRowDraft[];
}

function buildInitialDraft(stage: StageId, marks?: AcademicMarks): MarksDraft {
  const subjects = marks?.subjects ?? [];
  const stream: InterStreamId = marks?.stream ?? 'mpc';
  const scoresBySubject: Record<string, string> = {};

  for (const name of CLASS10_FIXED_SUBJECTS) {
    scoresBySubject[name] = findSubjectScore(subjects, name);
  }
  for (const name of INTER_STREAM_SUBJECTS[stream]) {
    scoresBySubject[name] = findSubjectScore(subjects, name);
  }

  const fixedSet = new Set(CLASS10_FIXED_SUBJECTS.map((s) => s.toLowerCase()));
  const extraClass10 = subjects.find((s) => !fixedSet.has(s.subject.trim().toLowerCase()));

  const collegeRows: CollegeRowDraft[] =
    stage === 'college' || stage === 'graduate'
      ? subjects.slice(0, MAX_COLLEGE_CORE_SUBJECTS).map((s) => ({
          subject: s.subject,
          score: String(s.score),
        }))
      : [];
  while (collegeRows.length < 2) {
    collegeRows.push({ subject: '', score: '' });
  }

  return {
    stream,
    cgpa: marks?.cgpa !== undefined ? String(marks.cgpa) : '',
    scoresBySubject,
    secondLanguageName: extraClass10?.subject ?? CLASS10_SECOND_LANGUAGE_DEFAULT,
    secondLanguageScore: extraClass10 ? String(extraClass10.score) : '',
    collegeRows,
  };
}

function evaluateDraft(
  stage: StageId,
  draft: MarksDraft
): { marks: AcademicMarks | undefined; fieldErrors: Record<string, string>; firstError: string | null } {
  const fieldErrors: Record<string, string> = {};
  const subjects: SubjectMark[] = [];

  if (stage === 'class10') {
    for (const name of CLASS10_FIXED_SUBJECTS) {
      const raw = draft.scoresBySubject[name] ?? '';
      const err = validateSubjectScoreInput(raw);
      if (err) {
        fieldErrors[`subject-${name}`] = err;
      } else if (raw.trim()) {
        subjects.push({ subject: name, score: roundAcademicNumber(Number(raw.trim())) });
      }
    }

    const langErr = validateSubjectScoreInput(draft.secondLanguageScore);
    if (langErr) {
      fieldErrors['second-language'] = langErr;
    } else if (draft.secondLanguageScore.trim()) {
      const langLabel = draft.secondLanguageName.trim() || CLASS10_SECOND_LANGUAGE_DEFAULT;
      subjects.push({
        subject: langLabel,
        score: roundAcademicNumber(Number(draft.secondLanguageScore.trim())),
      });
    }
  } else if (stage === 'inter') {
    for (const name of INTER_STREAM_SUBJECTS[draft.stream]) {
      const raw = draft.scoresBySubject[name] ?? '';
      const err = validateSubjectScoreInput(raw);
      if (err) {
        fieldErrors[`subject-${name}`] = err;
      } else if (raw.trim()) {
        subjects.push({ subject: name, score: roundAcademicNumber(Number(raw.trim())) });
      }
    }
  } else if (stage === 'college' || stage === 'graduate') {
    const cgpaErr = validateCgpaInput(draft.cgpa);
    if (cgpaErr) {
      fieldErrors.cgpa = cgpaErr;
    }

    draft.collegeRows.slice(0, MAX_COLLEGE_CORE_SUBJECTS).forEach((row, idx) => {
      const scoreErr = validateSubjectScoreInput(row.score);
      if (scoreErr) {
        fieldErrors[`college-score-${idx}`] = scoreErr;
      } else if (row.score.trim()) {
        const name = row.subject.trim();
        if (!name) {
          fieldErrors[`college-name-${idx}`] = 'Add the subject name for this mark.';
        } else {
          subjects.push({ subject: name, score: roundAcademicNumber(Number(row.score.trim())) });
        }
      }
    });
  }

  const firstError = Object.values(fieldErrors)[0] ?? null;
  const cgpaValue =
    (stage === 'college' || stage === 'graduate') && draft.cgpa.trim() && !fieldErrors.cgpa
      ? roundAcademicNumber(Number(draft.cgpa.trim()))
      : undefined;

  if (cgpaValue === undefined && subjects.length === 0) {
    return { marks: undefined, fieldErrors, firstError };
  }

  const result: AcademicMarks = { subjects };
  if (stage === 'inter') result.stream = draft.stream;
  if (cgpaValue !== undefined) result.cgpa = cgpaValue;

  return { marks: result, fieldErrors, firstError };
}

/** Optional stage-adaptive Subject-wise marks inputs (Class 10, Intermediate streams, College CGPA + core subjects). */
export function SubjectMarksSection({
  stage,
  initialMarks,
  onMarksChange,
}: SubjectMarksSectionProps) {
  const [draft, setDraft] = useState<MarksDraft>(() => buildInitialDraft(stage, initialMarks));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (!stageSupportsSubjectMarks(stage)) {
    return null;
  }

  const applyDraft = (nextDraft: MarksDraft) => {
    setDraft(nextDraft);
    const { marks, fieldErrors: nextErrors, firstError } = evaluateDraft(stage, nextDraft);
    setFieldErrors(nextErrors);
    onMarksChange(marks, firstError);
  };

  const handleSubjectScoreChange = (subjectName: string, value: string) => {
    applyDraft({
      ...draft,
      scoresBySubject: { ...draft.scoresBySubject, [subjectName]: value },
    });
  };

  const handleStreamSelect = (nextStream: InterStreamId) => {
    applyDraft({ ...draft, stream: nextStream });
  };

  const handleCollegeRowChange = (idx: number, patch: Partial<CollegeRowDraft>) => {
    const nextRows = draft.collegeRows.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    applyDraft({ ...draft, collegeRows: nextRows });
  };

  const handleAddCollegeRow = () => {
    if (draft.collegeRows.length >= MAX_COLLEGE_CORE_SUBJECTS) return;
    applyDraft({ ...draft, collegeRows: [...draft.collegeRows, { subject: '', score: '' }] });
  };

  const handleRemoveCollegeRow = (idx: number) => {
    const nextRows = draft.collegeRows.filter((_, i) => i !== idx);
    applyDraft({
      ...draft,
      collegeRows: nextRows.length > 0 ? nextRows : [{ subject: '', score: '' }],
    });
  };

  const inputClass = (hasError: boolean) =>
    `w-full px-3 py-2 text-sm font-mono tabular-nums text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
      hasError
        ? 'border-rose-400 focus:ring-rose-500/30 focus:border-rose-500'
        : 'border-slate-200 focus:ring-sky-500/30 focus:border-sky-500'
    }`;

  return (
    <div className="pt-2 space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          Subject-wise marks <span className="font-normal text-slate-500">(optional)</span>
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          {stage === 'class10' &&
            'Enter marks out of 100 (Telangana SSC / CBSE) so Summit can compare subjects for stream advice.'}
          {stage === 'inter' &&
            'Pick your Intermediate stream and enter marks out of 100 to sharpen college and career fit.'}
          {(stage === 'college' || stage === 'graduate') &&
            'Add your CGPA (0–10) and up to 4 core subjects (0–100) for sharper skill-gap and readiness insights.'}
        </p>
      </div>

      {stage === 'class10' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
          {CLASS10_FIXED_SUBJECTS.map((subject) => {
            const key = `subject-${subject}`;
            const error = fieldErrors[key];
            const inputId = `mark-${subject.toLowerCase().replace(/\s+/g, '-')}`;
            const errorId = `${inputId}-error`;
            return (
              <div key={subject} className="space-y-1">
                <label htmlFor={inputId} className="block text-xs font-medium text-slate-700">
                  {subject}
                </label>
                <input
                  id={inputId}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="any"
                  value={draft.scoresBySubject[subject] ?? ''}
                  onChange={(e) => handleSubjectScoreChange(subject, e.target.value)}
                  placeholder="Marks /100"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? errorId : undefined}
                  className={inputClass(Boolean(error))}
                />
                {error && (
                  <p id={errorId} role="alert" className="text-xs text-rose-700">
                    {error}
                  </p>
                )}
              </div>
            );
          })}

          <div className="space-y-1">
            <label htmlFor="mark-second-language-score" className="block text-xs font-medium text-slate-700">
              {draft.secondLanguageName.trim() || CLASS10_SECOND_LANGUAGE_DEFAULT}
            </label>
            <div className="flex gap-2">
              <input
                id="mark-second-language-name"
                type="text"
                value={draft.secondLanguageName}
                onChange={(e) => applyDraft({ ...draft, secondLanguageName: e.target.value })}
                aria-label="Second language subject name"
                placeholder="Telugu / Hindi"
                className="w-3/5 px-2.5 py-2 text-xs text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-colors"
              />
              <input
                id="mark-second-language-score"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="any"
                value={draft.secondLanguageScore}
                onChange={(e) => applyDraft({ ...draft, secondLanguageScore: e.target.value })}
                placeholder="/100"
                aria-invalid={Boolean(fieldErrors['second-language'])}
                aria-describedby={fieldErrors['second-language'] ? 'mark-second-language-error' : undefined}
                className={`w-2/5 ${inputClass(Boolean(fieldErrors['second-language']))}`}
              />
            </div>
            {fieldErrors['second-language'] && (
              <p id="mark-second-language-error" role="alert" className="text-xs text-rose-700">
                {fieldErrors['second-language']}
              </p>
            )}
          </div>
        </div>
      )}

      {stage === 'inter' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Intermediate stream">
            {INTER_STREAMS.map((option) => {
              const active = draft.stream === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleStreamSelect(option.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-50 text-sky-800 border-sky-300'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
            {INTER_STREAM_SUBJECTS[draft.stream].map((subject) => {
              const key = `subject-${subject}`;
              const error = fieldErrors[key];
              const inputId = `mark-inter-${subject.toLowerCase().replace(/\s+/g, '-')}`;
              const errorId = `${inputId}-error`;
              return (
                <div key={subject} className="space-y-1">
                  <label htmlFor={inputId} className="block text-xs font-medium text-slate-700">
                    {subject}
                  </label>
                  <input
                    id={inputId}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step="any"
                    value={draft.scoresBySubject[subject] ?? ''}
                    onChange={(e) => handleSubjectScoreChange(subject, e.target.value)}
                    placeholder="Marks /100"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    className={inputClass(Boolean(error))}
                  />
                  {error && (
                    <p id={errorId} role="alert" className="text-xs text-rose-700">
                      {error}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(stage === 'college' || stage === 'graduate') && (
        <div className="space-y-4">
          <div className="max-w-xs space-y-1">
            <label htmlFor="mark-college-cgpa" className="block text-xs font-medium text-slate-700">
              CGPA (0–10)
            </label>
            <input
              id="mark-college-cgpa"
              type="number"
              inputMode="decimal"
              min={0}
              max={10}
              step="0.01"
              value={draft.cgpa}
              onChange={(e) => applyDraft({ ...draft, cgpa: e.target.value })}
              placeholder="e.g., 8.4"
              aria-invalid={Boolean(fieldErrors.cgpa)}
              aria-describedby={fieldErrors.cgpa ? 'mark-college-cgpa-error' : undefined}
              className={inputClass(Boolean(fieldErrors.cgpa))}
            />
            {fieldErrors.cgpa && (
              <p id="mark-college-cgpa-error" role="alert" className="text-xs text-rose-700">
                {fieldErrors.cgpa}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700">Core subjects (up to 4, marks out of 100)</span>
              {draft.collegeRows.length < MAX_COLLEGE_CORE_SUBJECTS && (
                <button
                  type="button"
                  onClick={handleAddCollegeRow}
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add subject</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {draft.collegeRows.map((row, idx) => {
                const nameErr = fieldErrors[`college-name-${idx}`];
                const scoreErr = fieldErrors[`college-score-${idx}`];
                const nameErrId = `college-name-error-${idx}`;
                const scoreErrId = `college-score-error-${idx}`;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.subject}
                        onChange={(e) => handleCollegeRowChange(idx, { subject: e.target.value })}
                        placeholder={`Core subject ${idx + 1} (e.g., DSA)`}
                        aria-label={`Core subject ${idx + 1} name`}
                        aria-invalid={Boolean(nameErr)}
                        aria-describedby={nameErr ? nameErrId : undefined}
                        className={`flex-1 px-3 py-2 text-sm text-slate-900 bg-white border rounded-xl focus:outline-none focus:ring-2 transition-colors ${
                          nameErr
                            ? 'border-rose-400 focus:ring-rose-500/30 focus:border-rose-500'
                            : 'border-slate-200 focus:ring-sky-500/30 focus:border-sky-500'
                        }`}
                      />
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={100}
                        step="any"
                        value={row.score}
                        onChange={(e) => handleCollegeRowChange(idx, { score: e.target.value })}
                        placeholder="Marks /100"
                        aria-label={`Core subject ${idx + 1} marks out of 100`}
                        aria-invalid={Boolean(scoreErr)}
                        aria-describedby={scoreErr ? scoreErrId : undefined}
                        className={`w-32 ${inputClass(Boolean(scoreErr))}`}
                      />
                      {draft.collegeRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCollegeRow(idx)}
                          aria-label={`Remove core subject ${idx + 1}`}
                          className="p-2 text-slate-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    {nameErr && (
                      <p id={nameErrId} role="alert" className="text-xs text-rose-700">
                        {nameErr}
                      </p>
                    )}
                    {scoreErr && (
                      <p id={scoreErrId} role="alert" className="text-xs text-rose-700">
                        {scoreErr}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <GradeConverter
              targets={draft.collegeRows.map((row, i) => row.subject.trim() || `Core subject ${i + 1}`)}
              onUse={(i, pct) => handleCollegeRowChange(i, { score: String(pct) })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
