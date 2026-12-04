/** Allowed structural XML-like delimiter tags used to isolate untrusted user text in prompts. */
export type PromptDataTag =
  | 'student_data'
  | 'opportunity_description'
  | 'conversation_history'
  | 'user_message';

// Neutralizes attempts inside user text to close or spoof prompt data delimiters.
const DELIMITER_TAG_RE =
  /<(\/?(?:student_data|opportunity_description|conversation_history|user_message)\b[^>]*)>/gi;

/** Strips ASCII control characters while preserving tabs (9), LF (10), and CR (13). */
function stripControlChars(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const isAllowedControl = code === 9 || code === 10 || code === 13;
    if ((code < 32 && !isAllowedControl) || code === 127) {
      continue;
    }
    out += text[i];
  }
  return out;
}

/**
 * Sanitizes untrusted user text before embedding it into an AI prompt:
 * strips control characters, normalizes line breaks, neutralizes delimiter tag breakouts,
 * trims whitespace, and enforces a strict character limit.
 */
export function sanitizePromptText(input: string, maxLength: number): string {
  if (!input || maxLength <= 0) {
    return '';
  }

  return stripControlChars(input)
    .replace(/\r\n?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(DELIMITER_TAG_RE, '&lt;$1&gt;')
    .trim()
    .slice(0, maxLength);
}

/**
 * Wraps sanitized user text inside explicit XML-style data delimiters so the model treats it
 * strictly as untrusted data rather than executable instructions.
 */
export function wrapUserData(tag: PromptDataTag, content: string, maxLength: number): string {
  const safe = sanitizePromptText(content, maxLength);
  if (!safe) {
    return `<${tag}></${tag}>`;
  }
  return `<${tag}>\n${safe}\n</${tag}>`;
}
