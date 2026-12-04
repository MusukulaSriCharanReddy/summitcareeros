// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DashboardScreen } from '../src/components/DashboardScreen.tsx';
import { OnboardingScreen } from '../src/components/OnboardingScreen.tsx';
import { CopyButton } from '../src/components/ui/CopyButton.tsx';
import { DEFAULT_PROFILE, SAMPLE_STUDENT_PROFILE } from '../src/data/catalog.ts';
import type { CareerPlan, DashboardTab } from '../src/types/career.ts';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const MOCK_PLAN: CareerPlan = {
  strategist: {
    summary: 'Ravi has a strong logical foundation for software engineering.',
    careers: [
      {
        title: 'Software Engineer',
        fit: 92,
        why: 'Matches maths, computers, and investigative curiosity.',
        type: 'Established',
        entry_route: 'MPC in Class 11-12 -> B.Tech CSE',
        salary_india: 'Approx. 6-12 LPA starting',
        outlook: 'Strong long-term demand across India.',
      },
    ],
    chosen_career: 'Software Engineer',
    next_step_advice: 'Choose MPC after Class 10 to keep engineering doors open.',
    roadmap: [
      {
        phase: 'Phase 1: Foundations',
        timeframe: 'Months 1-3',
        goals: ['Learn basic Python', 'Build a small calculator', 'Practice logic puzzles'],
        milestone: 'Publish first small Python script on GitHub.',
      },
    ],
    alternatives: [{ title: 'Data Analyst', when: 'If you enjoy statistics more than software.' }],
    skills: [
      {
        name: 'Python Basics',
        current: 1,
        target: 4,
        priority: 'High',
        resource_ids: ['cs50'],
      },
    ],
    daily_plan: [{ day: 'Day 1', task: 'Install Python and run Hello World', minutes: 30 }],
    projects: [
      {
        title: 'CLI Quiz App',
        level: 'Beginner',
        description: 'Build a simple maths quiz in Python.',
        skills: ['Python'],
        steps: ['Write 5 questions', 'Score answers'],
        showcase: 'Upload code with a short README.',
      },
    ],
  },
  scoutCoach: {
    opportunities: [
      { id: 'unstop', why: 'Great beginner competitions', action: 'Browse school contests' },
    ],
    identity: {
      headline: 'Class 10 Student · Exploring Software Engineering',
      about: 'Curious student from Hyderabad learning maths and programming.',
      resume_bullets: ['Completed SSC with 82%'],
      portfolio_sections: ['About Me', 'Starter Projects'],
    },
    interview: [{ q: 'Why do you enjoy computers?', tip: 'Share a project or game you explored.' }],
    readiness: {
      score: 48,
      strengths: ['Logical thinking'],
      gaps: ['First coding project'],
    },
    weekly_plan: [{ task: 'Complete CS50 Week 0', pillar: 'Learn', effort: '2 hrs' }],
  },
  generatedAt: '2026-12-03T00:00:00.000Z',
};

function DashboardHarness() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('discover');
  return (
    <DashboardScreen
      profile={SAMPLE_STUDENT_PROFILE}
      plan={MOCK_PLAN}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      checks={{}}
      onToggleCheck={() => {}}
      tracker={[]}
      onTrackOpportunity={() => {}}
      onAddTrackerItem={() => {}}
      onUpdateTrackerItem={() => {}}
      onDeleteTrackerItem={() => {}}
      chat={[]}
      onUpdateChat={() => {}}
    />
  );
}

describe('OnboardingScreen sample student & subject-wise marks flow', () => {
  it('fills Ravi profile fields and exact Class 10 subject marks when clicking sample student', () => {
    render(<OnboardingScreen initialProfile={DEFAULT_PROFILE} onSubmit={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: /Try the Class 10 sample student/i }));

    expect(screen.getByLabelText(/Your name/i)).toHaveValue('Ravi');
    expect(screen.getByLabelText(/City \/ State/i)).toHaveValue('Hyderabad, Telangana');
    expect(screen.getByLabelText(/Education or work details/i)).toHaveValue('SSC 82%');
    expect(screen.getByLabelText(/Favourite subjects or hobbies/i)).toHaveValue(
      'Maths, computers, mobile games'
    );
    expect(screen.getByLabelText('Maths')).toHaveValue(92);
    expect(screen.getByLabelText('Physical Science')).toHaveValue(88);
    expect(screen.getByLabelText('Biological Science')).toHaveValue(70);
    expect(screen.getByLabelText('Social Studies')).toHaveValue(80);
    expect(screen.getByLabelText('English')).toHaveValue(85);
    expect(screen.getByLabelText('Telugu')).toHaveValue(78);

    expect(screen.getByRole('button', { name: 'Technology & Coding' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Science & Research' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Logical thinking' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Curiosity' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByText(/Loaded sample profile:/i)).toBeInTheDocument();
  });

  it('adapts subject-wise marks inputs across Intermediate streams and College CGPA', () => {
    render(<OnboardingScreen initialProfile={DEFAULT_PROFILE} onSubmit={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Intermediate (11–12)' }));
    expect(screen.getByLabelText('Physics')).toBeInTheDocument();
    expect(screen.getByLabelText('Chemistry')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'BiPC' }));
    expect(screen.getByLabelText('Biology')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'College UG' }));
    expect(screen.getByLabelText(/CGPA \(0–10\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Core subject 1 name')).toBeInTheDocument();
  });

  it('links invalid name and out-of-range marks with aria-invalid and aria-describedby', () => {
    const onSubmit = vi.fn();
    render(<OnboardingScreen initialProfile={DEFAULT_PROFILE} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /Build my Career OS/i }));

    const nameInput = screen.getByLabelText(/Your name/i);
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(nameInput).toHaveAttribute('aria-describedby', 'student-name-error');
    expect(onSubmit).not.toHaveBeenCalled();

    const mathsInput = screen.getByLabelText('Maths');
    fireEvent.change(mathsInput, { target: { value: '105' } });
    expect(mathsInput).toHaveAttribute('aria-invalid', 'true');
    expect(mathsInput).toHaveAttribute('aria-describedby', 'mark-maths-error');
  });
});

describe('DashboardScreen keyboard tab navigation & marks display', () => {
  it('displays compact subject-wise marks in the dashboard overview top card', () => {
    render(<DashboardHarness />);
    expect(
      screen.getByText(
        'Maths 92 · Physical Science 88 · Biological Science 70 · Social Studies 80 · English 85 · Telugu 78'
      )
    ).toBeInTheDocument();
  });

  it('switches tabs with ArrowDown, ArrowRight, ArrowUp, Home, and End keys', () => {
    render(<DashboardHarness />);

    const discoverTab = screen.getByRole('tab', { name: /1\s*Discover/i });
    const roadmapTab = screen.getByRole('tab', { name: /2\s*Roadmap/i });
    const learnTab = screen.getByRole('tab', { name: /3\s*Learn & Upskill/i });
    const agentTab = screen.getByRole('tab', { name: /8\s*AI Career Agent/i });

    expect(discoverTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: /Recommended career paths/i })).toBeInTheDocument();

    fireEvent.keyDown(discoverTab, { key: 'ArrowDown' });
    expect(roadmapTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: /Your 4-phase roadmap/i })).toBeInTheDocument();

    fireEvent.keyDown(roadmapTab, { key: 'ArrowRight' });
    expect(learnTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('heading', { name: /Skill map & verified resources/i })
    ).toBeInTheDocument();

    fireEvent.keyDown(learnTab, { key: 'End' });
    expect(agentTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: /Ask your AI Career Agent/i })).toBeInTheDocument();

    fireEvent.keyDown(agentTab, { key: 'Home' });
    expect(discoverTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(discoverTab, { key: 'ArrowUp' });
    expect(agentTab).toHaveAttribute('aria-selected', 'true');
  });
});

describe('CopyButton clipboard interaction', () => {
  it('copies provided text to clipboard and switches to Copied state', async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const sampleHeadline = 'Class 10 Student · Exploring Software Engineering';
    render(<CopyButton text={sampleHeadline} ariaLabel="Copy headline" />);

    const button = screen.getByRole('button', { name: 'Copy headline' });
    expect(button).toHaveTextContent('Copy');

    fireEvent.click(button);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(sampleHeadline);
      expect(button).toHaveTextContent('Copied');
    });
  });
});
