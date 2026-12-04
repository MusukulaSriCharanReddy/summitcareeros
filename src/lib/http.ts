/**
 * Single structured error type for frontend API requests so UI components can display
 * clear, consistent error messages without inspecting raw HTTP responses.
 */
export class ApiClientError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 0) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
  }
}

/**
 * Safely parses a fetch Response as JSON, protecting the UI from non-JSON error payloads
 * (such as HTML fallback pages or empty responses).
 */
export async function parseJsonResponse<T>(res: Response, fallbackError: string): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const raw = await res.text();
  let parsed: unknown = null;

  if (contentType.includes('application/json') || raw.trim().startsWith('{')) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const serverMessage =
      typeof parsed === 'object' &&
      parsed !== null &&
      'error' in parsed &&
      typeof (parsed as { error?: unknown }).error === 'string'
        ? (parsed as { error: string }).error
        : fallbackError;
    throw new ApiClientError(serverMessage, res.status);
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new ApiClientError(fallbackError, res.status);
  }

  return parsed as T;
}

/**
 * Sends a JSON POST request and validates the JSON response using ApiClientError.
 */
export async function postJson<TResponse, TBody = unknown>(
  url: string,
  body: TBody,
  fallbackError: string
): Promise<TResponse> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  return parseJsonResponse<TResponse>(res, fallbackError);
}
