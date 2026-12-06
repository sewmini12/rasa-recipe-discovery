import type { ApiErrorCode } from '../../types';
import { ApiError } from './apiError';

export interface HttpRequestOptions {
  readonly method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly headers?: Record<string, string>;
  readonly body?: unknown;
  readonly timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 12_000;

const extractServerMessage = (payload: unknown): string | null => {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    typeof (payload as { message?: unknown }).message === 'string'
  ) {
    return (payload as { message: string }).message;
  }
  return null;
};

const classifyStatus = (status: number): ApiErrorCode => {
  if (status === 401 || status === 403) {
    return 'UNAUTHORIZED';
  }
  if (status === 404) {
    return 'NOT_FOUND';
  }
  if (status >= 500) {
    return 'SERVER_ERROR';
  }
  return 'CLIENT_ERROR';
};

/**
 * Shared typed JSON HTTP client built on native `fetch` with timeout support
 * and normalized `ApiError` handling.
 */
export async function requestJson(
  url: string,
  options: HttpRequestOptions = {},
): Promise<unknown> {
  const {
    method = 'GET',
    headers = {},
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: unknown = null;

    if (rawText.trim().length > 0) {
      try {
        parsed = JSON.parse(rawText) as unknown;
      } catch {
        if (!response.ok) {
          throw new ApiError(
            classifyStatus(response.status),
            `Request failed with status ${response.status}.`,
            response.status,
          );
        }
        throw new ApiError(
          'INVALID_RESPONSE',
          'Received a malformed JSON response from the server.',
          response.status,
        );
      }
    }

    if (!response.ok) {
      const serverMessage =
        extractServerMessage(parsed) ??
        `Request failed with status ${response.status}.`;
      throw new ApiError(
        classifyStatus(response.status),
        serverMessage,
        response.status,
      );
    }

    return parsed;
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        'TIMEOUT',
        'The request timed out. Please check your connection and try again.',
      );
    }

    throw new ApiError(
      'NETWORK_ERROR',
      'Unable to reach the server. Check your internet connection.',
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
