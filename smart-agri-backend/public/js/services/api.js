
const DEFAULT_API_BASE = 'http://127.0.0.1:5000/api';
const IN_FLIGHT_REQUESTS = new Map();
const RESPONSE_CACHE = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

const _cfg = () => window.AGRISENSE_CONFIG ?? {};

export function getBaseUrl() {
  if (_cfg().apiBaseUrl) {
    return _cfg().apiBaseUrl.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null' && window.location.protocol.startsWith('http')) {
    return `${window.location.origin}/api`;
  }
  return DEFAULT_API_BASE.replace(/\/$/, '');
}

function getTimeout() {
  return _cfg().timeout ?? 5_000;
}

export class ApiError extends Error {
  constructor(message, statusCode, body) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.body = body;
  }
}

export async function request(endpoint, opts = {}) {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${getBaseUrl()}${cleanEndpoint}`;
  const isGet = !opts.method || opts.method.toUpperCase() === 'GET';

  if (isGet) {
    const cached = RESPONSE_CACHE.get(url);
    if (cached && (Date.now() - cached.timestamp < CACHE_TTL_MS)) {
      return cached.data;
    }
  }

  if (isGet && IN_FLIGHT_REQUESTS.has(url)) {
    return IN_FLIGHT_REQUESTS.get(url);
  }

  const timeoutMs = opts.timeout ?? (cleanEndpoint.includes('/agent') ? 90_000 : 15_000);
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  const fetchPromise = (async () => {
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

      if (isGet && body) {
        RESPONSE_CACHE.set(url, { timestamp: Date.now(), data: body });
      }

      return body;
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new ApiError('Request timed out', 408);
      }
      throw err;
    } finally {
      clearTimeout(timerId);
      if (isGet) {
        IN_FLIGHT_REQUESTS.delete(url);
      }
    }
  })();

  if (isGet) {
    IN_FLIGHT_REQUESTS.set(url, fetchPromise);
  }

  return fetchPromise;
}

export const api = {
  get(endpoint, params = {}) {
    const qs = new URLSearchParams(params).toString();
    const path = qs ? `${endpoint}?${qs}` : endpoint;
    return request(path, { method: 'GET' });
  },

  post(endpoint, body = {}) {
    return request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  put(endpoint, body = {}) {
    return request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  delete(endpoint) {
    return request(endpoint, { method: 'DELETE' });
  },
};
