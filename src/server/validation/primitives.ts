/** Discriminated union returned by server request validators. */
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

/** Type guard verifying that an unknown value is a plain JSON object record. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Validates, trims, and length-bounds a string input field. */
export function readBoundedString(
  value: unknown,
  fieldLabel: string,
  maxLength: number,
  required = false
): ValidationResult<string> {
  if (value === undefined || value === null) {
    if (required) {
      return { ok: false, error: `${fieldLabel} is required.` };
    }
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: `${fieldLabel} must be text.` };
  }
  const trimmed = value.trim();
  if (required && !trimmed) {
    return { ok: false, error: `${fieldLabel} cannot be empty.` };
  }
  if (trimmed.length > maxLength) {
    return {
      ok: false,
      error: `${fieldLabel} is too long (maximum ${maxLength} characters).`,
    };
  }
  return { ok: true, value: trimmed };
}

/** Validates an optional list of strings with item-count and per-item length limits. */
export function readStringArray(
  value: unknown,
  fieldLabel: string,
  maxItems: number,
  maxItemLen: number
): ValidationResult<string[]> {
  if (value === undefined || value === null) {
    return { ok: true, value: [] };
  }
  if (!Array.isArray(value)) {
    return { ok: false, error: `${fieldLabel} must be a list.` };
  }
  if (value.length > maxItems) {
    return { ok: false, error: `${fieldLabel} has too many items (max ${maxItems}).` };
  }
  const cleaned: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') {
      return { ok: false, error: `${fieldLabel} entries must be text.` };
    }
    const t = item.trim();
    if (t.length > maxItemLen) {
      return {
        ok: false,
        error: `An entry in ${fieldLabel} exceeds ${maxItemLen} characters.`,
      };
    }
    if (t) cleaned.push(t);
  }
  return { ok: true, value: cleaned };
}
