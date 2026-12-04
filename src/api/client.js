import { account, configuration, expectedAccountHeader } from '../../shared/contracts/common.ts';

export class ApiError extends Error {
  constructor(status, error) {
    super(error?.message ?? 'Fieldbook couldn’t complete the request.');
    this.name = 'ApiError';
    this.status = status;
    this.code = error?.code;
    this.details = error?.details;
  }
}

export function createApi(fetchRequest = fetch) {
  async function request(path, { method = 'GET', body, accountId, headers, signal, allowMissing = false } = {}) {
    const requestHeaders = new Headers(headers);
    requestHeaders.set('Accept', allowMissing ? 'application/json, text/html' : 'application/json');
    if (body !== undefined || (method !== 'GET' && method !== 'HEAD')) {
      requestHeaders.set('Content-Type', 'application/json');
    }
    if (accountId !== undefined) requestHeaders.set(expectedAccountHeader, accountId);

    const response = await fetchRequest(path, {
      method, headers: requestHeaders, signal, credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.status === 204 || response.status === 304) return null;

    const json = response.headers.get('content-type')?.includes('application/json');
    if (allowMissing && (response.status === 404 || (response.ok && !json))) return null;
    const data = json ? await response.json() : null;
    if (!response.ok) throw new ApiError(response.status, data?.error);
    if (!json) throw new ApiError(502);
    return data;
  }

  return {
    request,
    async config(options) {
      const result = await request('/api/config', { ...options, allowMissing: true });
      return result === null ? null : configuration.parse(result);
    },
    async account(options) {
      try {
        return account.parse(await request('/api/me', options));
      } catch (error) {
        if (error.status === 401) return null;
        throw error;
      }
    },
    async signIn(provider, callbackURL) {
      const result = await request('/api/auth/sign-in/social', {
        method: 'POST', body: { provider, callbackURL, disableRedirect: true },
      });
      const destination = new URL(result.url);
      if (!['http:', 'https:'].includes(destination.protocol)) throw new ApiError(502);
      return destination.href;
    },
    async signOut() {
      return request('/api/auth/sign-out', { method: 'POST', body: {} });
    },
  };
}
