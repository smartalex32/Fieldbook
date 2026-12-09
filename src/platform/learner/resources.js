import { useEffect, useState } from 'react';
import { updateDomainInterests } from '../../catalog/legacy-domains.js';

const initial = { data: undefined, error: null };

// Requests are scoped to their URL and expected account. A stale result can
// neither display after an account change nor replace a newer request.
export function useResource(api, url, { accountId, revision, refreshSession } = {}) {
  const key = url && JSON.stringify([url, accountId]);
  const [response, setResponse] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const result = response && response.key === key ? response : initial;

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const retryOnline = () => setRefresh(value => value + 1);
    window.addEventListener('online', retryOnline);

    async function load() {
      try {
        const data = await api.request(url, { accountId, signal: controller.signal });
        if (!controller.signal.aborted) setResponse({ key, data, error: null });
      } catch (error) {
        if (controller.signal.aborted) return;
        const sessionChanged = Boolean(accountId && (error.status === 401 || error.code === 'account_changed'));
        setResponse(previous => ({
          key, data: !sessionChanged && previous?.key === key ? previous.data : undefined, error,
        }));
        if (sessionChanged) refreshSession?.();
      }
    }
    void load();

    return () => {
      controller.abort();
      window.removeEventListener('online', retryOnline);
    };
  }, [api, key, url, accountId, refresh, revision, refreshSession]);

  return {
    ...result,
    loading: Boolean(key && result.data === undefined && !result.error),
    retry() {
      setResponse(previous => previous?.key === key ? { ...previous, error: null } : previous);
      setRefresh(value => value + 1);
    },
    update(transform) {
      setResponse(previous => previous?.key === key
        ? { ...previous, data: transform(previous.data) }
        : previous);
    },
  };
}

export function usePublishedPaths({ api, configuration }) {
  return useResource(api, configuration ? '/api/paths' : null);
}

export function useSavedPaths({ api, accountId, retry }) {
  return useResource(api, accountId ? '/api/me/saved-paths' : null, { accountId, refreshSession: retry });
}

export function useInterests({ api, accountId, guestPreferences, retry }) {
  const resource = useResource(api, accountId ? '/api/me/preferences' : null, { accountId, refreshSession: retry });
  return accountId ? { ...resource, data: updateDomainInterests(resource.data) } : { data: guestPreferences };
}
