import type { FormEvent } from 'react';
import { Loader2, MessageSquare, RefreshCw, Send } from 'lucide-react';
import { useChat } from '../../hooks/useChat.ts';
import { QUICK_PROMPTS } from '../../lib/constants.ts';
import type {
  ChatMessage,
  ScoutCoachResult,
  StrategistResult,
  UserProfile,
} from '../../types/career.ts';
import { Card } from '../ui/Card.tsx';
import { Checkbox } from '../ui/Checkbox.tsx';
import { SectionHeader } from '../ui/SectionHeader.tsx';

/** Props for the Tab 8 AI Career Agent view. */
export interface AgentTabProps {
  profile: UserProfile;
  strategist: StrategistResult;
  scoutCoach: ScoutCoachResult;
  checks: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
  chat: ChatMessage[];
  onUpdateChat: (messages: ChatMessage[]) => void;
}

/** Tab 8: Weekly 5-task checklist and contextual AI Career Agent chat + mock interview mode. */
export function AgentTab({
  profile,
  strategist,
  scoutCoach,
  checks,
  onToggleCheck,
  chat,
  onUpdateChat,
}: AgentTabProps) {
  const {
    input,
    setInput,
    sending,
    chatError,
    mockMode,
    sendMessage,
    retryLast,
    startMockInterview,
    sendQuickPrompt,
  } = useChat({ profile, strategist, scoutCoach, chat, onUpdateChat });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input, mockMode ? 'mock_interview' : 'chat');
  };

  return (
    <div className="space-y-8">
      <Card className="space-y-4">
        <SectionHeader
          title="This week’s 5-task plan"
          description={`Balanced across your ${profile.hoursPerWeek} hours/week. Tick tasks as you finish them.`}
        />

        <ul className="divide-y divide-slate-100">
          {scoutCoach.weekly_plan.map((item, idx) => {
            const checkKey = `weekly-${idx}`;
            const isChecked = Boolean(checks[checkKey]);
            return (
              <li key={checkKey}>
                <Checkbox
                  checked={isChecked}
                  onChange={() => onToggleCheck(checkKey)}
                  className="py-3.5 -mx-3 px-3"
                >
                  <div className="space-y-0.5">
                    <p
                      className={`text-sm leading-relaxed ${
                        isChecked ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {item.task}
                    </p>
                    <div className="text-xs text-slate-500">
                      <span>{item.pillar}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{item.effort}</span>
                    </div>
                  </div>
                </Checkbox>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="space-y-5">
        <SectionHeader
          title="Ask your AI Career Agent"
          description="Knows your profile, roadmap, skills, and recommended opportunities."
          action={
            <button
              type="button"
              onClick={startMockInterview}
              disabled={sending}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-sky-700 bg-sky-50 border border-sky-200/80 rounded-xl hover:bg-sky-100/80 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Start mock interview</span>
            </button>
          }
        />

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={sending}
              onClick={() => sendQuickPrompt(q)}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200/90 rounded-xl hover:bg-sky-50 hover:text-sky-800 hover:border-sky-200 disabled:opacity-50 transition-colors cursor-pointer text-left"
            >
              {q}
            </button>
          ))}
        </div>

        <div
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label="AI Career Agent conversation"
          className="min-h-[260px] max-h-[460px] overflow-y-auto rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-4"
        >
          {chat.length === 0 ? (
            <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center px-4 space-y-2">
              <p className="text-sm font-medium text-slate-700">
                Ready whenever you have a question, {profile.name}
              </p>
              <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                Pick one of the quick prompts above, start a mock interview, or ask anything about
                your stream, projects, or plan.
              </p>
            </div>
          ) : (
            chat.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-sky-600 text-white'
                      : 'bg-white text-slate-800 border border-slate-200/80'
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === 'assistant' && msg.followUps && msg.followUps.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[90%]">
                    {msg.followUps.map((fu, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={sending}
                        onClick={() => void sendMessage(fu, mockMode ? 'mock_interview' : 'chat')}
                        className="px-3 py-1.5 text-xs text-sky-800 bg-white border border-sky-200/80 rounded-lg hover:bg-sky-50 transition-colors cursor-pointer text-left"
                      >
                        {fu}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 pl-1">
              <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin" aria-hidden="true" />
              <span>Summit is thinking...</span>
            </div>
          )}
        </div>

        {chatError && (
          <div
            id="career-agent-chat-error"
            role="alert"
            className="p-3.5 rounded-xl bg-rose-50/80 border border-rose-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
          >
            <span className="text-sm text-rose-800">{chatError}</span>
            <button
              type="button"
              onClick={() => void retryLast()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer shrink-0 self-start sm:self-center"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Try again</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <label htmlFor="career-agent-chat-input" className="sr-only">
            Message your AI Career Agent
          </label>
          <input
            id="career-agent-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={Boolean(chatError)}
            aria-describedby={chatError ? 'career-agent-chat-error' : undefined}
            placeholder={
              mockMode
                ? 'Type your interview answer here...'
                : 'Ask anything about your career path, stream, or weekly plan...'
            }
            disabled={sending}
            className="flex-1 px-4 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-colors"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-sky-600 rounded-xl hover:bg-sky-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </Card>
    </div>
  );
}
