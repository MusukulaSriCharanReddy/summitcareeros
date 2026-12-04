import { useCallback, useRef, useState } from 'react';
import { CLIENT_API_ROUTES } from '../lib/constants.ts';
import { postJson } from '../lib/http.ts';
import type {
  ChatMessage,
  ChatMode,
  ScoutCoachResult,
  StrategistResult,
  UserProfile,
} from '../types/career.ts';

interface ChatApiResponse {
  reply: string;
  follow_ups?: string[];
}

interface UseChatOptions {
  profile: UserProfile;
  strategist: StrategistResult;
  scoutCoach: ScoutCoachResult;
  chat: ChatMessage[];
  onUpdateChat: (messages: ChatMessage[]) => void;
}

const CHAT_FALLBACK_ERROR = 'Could not reach your Career Agent right now. Please try again.';

/**
 * Manages Tab 8 contextual AI Career Agent chat and mock interview requests,
 * preventing duplicate in-flight submissions and supporting clean retries.
 */
export function useChat({ profile, strategist, scoutCoach, chat, onUpdateChat }: UseChatOptions) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<{ text: string; mode: ChatMode } | null>(null);
  const [mockMode, setMockMode] = useState(false);
  const sendingRef = useRef(false);

  const requestReply = useCallback(
    async (
      priorHistory: ChatMessage[],
      messageText: string,
      mode: ChatMode
    ): Promise<ChatMessage> => {
      const data = await postJson<ChatApiResponse>(
        CLIENT_API_ROUTES.chat,
        {
          profile,
          strategist,
          scoutCoach,
          history: priorHistory.map((m) => ({ role: m.role, content: m.content })),
          message: messageText,
          mode,
        },
        CHAT_FALLBACK_ERROR
      );

      return {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        followUps: Array.isArray(data.follow_ups) ? data.follow_ups : [],
        timestamp: new Date().toISOString(),
      };
    },
    [profile, scoutCoach, strategist]
  );

  const sendMessage = useCallback(
    async (text: string, mode: ChatMode = 'chat') => {
      const trimmed = text.trim();
      if (!trimmed || sendingRef.current) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      const nextHistory = [...chat, userMsg];
      onUpdateChat(nextHistory);
      setInput('');
      sendingRef.current = true;
      setSending(true);
      setChatError(null);
      setLastAttempt({ text: trimmed, mode });

      try {
        const assistantMsg = await requestReply(chat, trimmed, mode);
        onUpdateChat([...nextHistory, assistantMsg]);
      } catch (err) {
        setChatError(
          err instanceof Error ? err.message : 'Summit could not reply right now. Please try again.'
        );
      } finally {
        sendingRef.current = false;
        setSending(false);
      }
    },
    [chat, onUpdateChat, requestReply]
  );

  const retryLast = useCallback(async () => {
    if (!lastAttempt || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setChatError(null);

    try {
      const prior = chat.slice(0, -1);
      const assistantMsg = await requestReply(prior, lastAttempt.text, lastAttempt.mode);
      onUpdateChat([...chat, assistantMsg]);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Summit could not reply right now. Please try again.'
      );
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }, [chat, lastAttempt, onUpdateChat, requestReply]);

  const startMockInterview = useCallback(() => {
    setMockMode(true);
    void sendMessage(
      `Start a friendly mock interview for me as a ${profile.stage} student preparing for ${strategist.chosen_career}. Ask me question 1 now.`,
      'mock_interview'
    );
  }, [profile.stage, sendMessage, strategist.chosen_career]);

  const sendQuickPrompt = useCallback(
    (prompt: string) => {
      setMockMode(false);
      void sendMessage(prompt, 'chat');
    },
    [sendMessage]
  );

  return {
    input,
    setInput,
    sending,
    chatError,
    mockMode,
    sendMessage,
    retryLast,
    startMockInterview,
    sendQuickPrompt,
  };
}
