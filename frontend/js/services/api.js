/**
 * AgriSense — Base API Layer
 *
 * All network calls go through this module.
 * Direct fetch() calls from components are strictly disallowed.
 *
 * Points by default to http://127.0.0.1:5000/api
 */

const DEFAULT_API_BASE = 'http://127.0.0.1:5000/api';

const _cfg = () => window.AGRISENSE_CONFIG ?? {};

/** @returns {string} Base URL with no trailing slash */
export function getBaseUrl() {
  return (_cfg().apiBaseUrl ?? DEFAULT_API_BASE).replace(/\/$/, '');
}

/** @returns {number} Request timeout in ms */
function getTimeout() {
  return _cfg().timeout ?? 10_000;
}

/**
 * Custom error class for API failures.
 */
export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode]
   * @param {any}    [body]
   */
  constructor(message, statusCode, body) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.body = body;
  }
}

/**
 * Core fetch wrapper — adds timeout, JSON parsing, and error normalization.
 *
 * @param {string}      endpoint  - Path relative to apiBaseUrl (e.g. '/sensors/1/data')
 * @param {RequestInit} [opts]    - Standard fetch options
 * @returns {Promise<any>}
 */
export async function request(endpoint, opts = {}) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), getTimeout());

  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${getBaseUrl()}${cleanEndpoint}`;

  try {
    const response = await fetch(url, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...opts.headers,
      },
      signal: controller.signal,
    });

    let body;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    if (!response.ok) {
      throw new ApiError(
        body?.message ?? `HTTP ${response.status} ${response.statusText}`,
        response.status,
        body,
      );
    }

    return body;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError('Request timed out', 408);
    }
    throw err;
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Convenience wrappers for common HTTP verbs.
 */
export const api = {
  /**
   * @param {string} endpoint
   * @param {Record<string, string|number>} [params]
   */
  get(endpoint, params = {}) {
    const qs = new URLSearchParams(params).toString();
    const path = qs ? `${endpoint}?${qs}` : endpoint;
    return request(path, { method: 'GET' });
  },

  /**
   * @param {string} endpoint
   * @param {any}    body
   */
  post(endpoint, body = {}) {
    return request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  /**
   * @param {string} endpoint
   * @param {any}    body
   */
  put(endpoint, body = {}) {
    return request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  /** @param {string} endpoint */
  delete(endpoint) {
    return request(endpoint, { method: 'DELETE' });
  },
};
