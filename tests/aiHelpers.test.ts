import { describe, expect, it, vi } from 'vitest';
import {
  MODEL_FALLBACK_LIST,
  generateWithModelFallback,
  safeParseModelJson,
  sanitizeErrorForLog,
} from '../src/server/aiHelpers.ts';

describe('safeParseModelJson', () => {
  it('parses clean JSON objects', () => {
    const res = safeParseModelJson<{ ok: boolean; count: number }>('{"ok":true,"count":3}');
    expect(res).toEqual({ ok: true, count: 3 });
  });

  it('strips markdown json code fences', () => {
    const res = safeParseModelJson<{ reply: string }>('```json\n{"reply":"Hello Ravi"}\n```');
    expect(res).toEqual({ reply: 'Hello Ravi' });
  });

  it('extracts JSON object surrounded by stray text', () => {
    const res = safeParseModelJson<{ score: number }>('Here is your result:\n{"score":88}\nDone.');
    expect(res).toEqual({ score: 88 });
  });

  it('throws on empty or malformed payloads', () => {
    expect(() => safeParseModelJson('   ')).toThrow('Empty response from Gemini');
    expect(() => safeParseModelJson('<!doctype html><html></html>')).toThrow(SyntaxError);
  });
});

describe('generateWithModelFallback', () => {
  it('returns immediately when primary model succeeds and logs the answering model', async () => {
    const logger = { log: vi.fn(), warn: vi.fn() };
    const sleep = vi.fn(async () => {});
    const callModel = vi.fn(async () => '{"reply":"ok"}');

    const result = await generateWithModelFallback<{ reply: string }>({
      label: 'chat',
      callModel,
      sleep,
      logger,
    });

    expect(result.model).toBe(MODEL_FALLBACK_LIST[0]);
    expect(result.data).toEqual({ reply: 'ok' });
    expect(callModel).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
    expect(logger.log).toHaveBeenCalledWith(
      `[Summit AI] chat answered by model: ${MODEL_FALLBACK_LIST[0]}`
    );
  });

  it('retries once after 1.5s on 429 and falls back to the next model on continued 429/503', async () => {
    const logger = { log: vi.fn(), warn: vi.fn() };
    const sleep = vi.fn(async () => {});
    const calls: string[] = [];

    const callModel = vi.fn(async (model: string) => {
      calls.push(model);
      if (model === 'gemini-3.5-flash-lite') {
        throw new Error('429 RESOURCE_EXHAUSTED');
      }
      if (model === 'gemini-3.5-flash') {
        throw new Error('503 UNAVAILABLE');
      }
      return '{"reply":"answered by third model"}';
    });

    const result = await generateWithModelFallback<{ reply: string }>({
      label: 'strategist',
      callModel,
      sleep,
      logger,
    });

    expect(calls).toEqual([
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3.5-flash',
      'gemini-3.1-flash-lite',
    ]);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(1500);
    expect(result.model).toBe('gemini-3.1-flash-lite');
    expect(result.data.reply).toBe('answered by third model');
  });

  it('moves immediately to next model on 404 without waiting', async () => {
    const logger = { log: vi.fn(), warn: vi.fn() };
    const sleep = vi.fn(async () => {});

    const callModel = vi.fn(async (model: string) => {
      if (model === 'gemini-3.5-flash-lite') {
        throw new Error('404 NOT_FOUND');
      }
      return '{"reply":"from second"}';
    });

    const result = await generateWithModelFallback<{ reply: string }>({
      label: 'match',
      callModel,
      sleep,
      logger,
    });

    expect(result.model).toBe('gemini-3.5-flash');
    expect(sleep).not.toHaveBeenCalled();
  });

  it('throws immediately on non-retryable 403 permission error', async () => {
    const logger = { log: vi.fn(), warn: vi.fn() };
    const sleep = vi.fn(async () => {});
    const callModel = vi.fn(async () => {
      throw new Error('403 API_KEY_INVALID');
    });

    await expect(
      generateWithModelFallback({
        label: 'chat',
        callModel,
        sleep,
        logger,
      })
    ).rejects.toThrow('403 API_KEY_INVALID');

    expect(callModel).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });
});

describe('sanitizeErrorForLog', () => {
  it('redacts API keys and bearer tokens from log strings', () => {
    const sanitized = sanitizeErrorForLog(
      new Error('Failed with key AIzaSyABCDEF1234567890abcdef12345 and Bearer secret_tok_99')
    );
    expect(sanitized).not.toContain('AIzaSy');
    expect(sanitized).not.toContain('secret_tok_99');
    expect(sanitized).toContain('[REDACTED_KEY]');
    expect(sanitized).toContain('Bearer [REDACTED]');
  });
});
