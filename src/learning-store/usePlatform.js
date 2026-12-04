import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createApi } from '../api/client.js';
import { clearAccountSnapshot, clearAccountStorage, createAccountStore } from './account.js';
import { createGuestStore } from './guest.js';
import { writeJSON } from './storage.js';

const sessionKey = 'fieldbook-session-change';
const importKey = id => 'fieldbook-guest-import-v1:' + encodeURIComponent(id);

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    const values = new Map();
    return {
      get length() { return values.size; },
      key: index => [...values.keys()][index],
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: key => values.delete(key),
    };
  }
}

function sessionSignal(storage) {
  writeJSON(storage, sessionKey, { time: Date.now(), nonce: crypto.randomUUID() });
}

export function usePlatform(catalog) {
  const [{ api, storage, guest }] = useState(() => {
    const storage = browserStorage();
    return { api: createApi(), storage, guest: createGuestStore(storage, catalog) };
  });
  const [configuration, setConfiguration] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [store, setStore] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [fault, setFault] = useState(null);
  const [revision, setRevision] = useState(0);
  const verifiedAccount = useRef(null);
  const retry = useCallback(() => setRevision(value => value + 1), []);
  const accountId = profile?.user.id;
  const viewStore = store?.accountId === accountId ? store?.value ?? guest : guest;
  const view = useSyncExternalStore(viewStore.subscribe, viewStore.getSnapshot);
  const guestView = useSyncExternalStore(guest.subscribe, guest.getSnapshot);

  useEffect(() => {
    const abort = new AbortController();
    let generation = 0;

    async function checkSession({ announce = false } = {}) {
      const attempt = ++generation;
      try {
        const config = await api.config({ signal: abort.signal });
        if (abort.signal.aborted || attempt !== generation) return;
        setConfiguration(config);
        const active = config ? await api.account({ signal: abort.signal }) : null;
        if (abort.signal.aborted || attempt !== generation) return;
        const nextId = active?.user.id ?? null;
        if (verifiedAccount.current && verifiedAccount.current !== nextId) {
          clearAccountSnapshot(storage, verifiedAccount.current);
        }
        verifiedAccount.current = nextId;
        setProfile(active);
        setSessionReady(true);
        setFault(null);
        if (announce && active) sessionSignal(storage);
      } catch (error) {
        if (!abort.signal.aborted && attempt === generation) {
          setFault(error);
          setSessionReady(true);
        }
      }
    }

    function onStorage(event) {
      if (event.key === sessionKey) {
        setSessionReady(false);
        setProfile(null);
        void checkSession();
        return;
      }
      if (event.key === null || [
        'fieldbook-course-progress', 'fieldbook-learning-records', 'radar-fieldbook-progress',
      ].includes(event.key)) guest.reload();
    }

    function recheck() {
      if (document.visibilityState === 'visible') void checkSession();
    }

    const currentUrl = new URL(window.location.href);
    const signedIn = currentUrl.searchParams.has('fieldbookAuth');
    if (signedIn) {
      try { sessionStorage.removeItem('fieldbook-auth-return'); } catch {
        // The callback URL already contains the return destination.
      }
      currentUrl.searchParams.delete('fieldbookAuth');
      window.history.replaceState(window.history.state, '', currentUrl);
    }
    void checkSession({ announce: signedIn });
    window.addEventListener('storage', onStorage);
    window.addEventListener('online', recheck);
    document.addEventListener('visibilitychange', recheck);
    return () => {
      abort.abort();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('online', recheck);
      document.removeEventListener('visibilitychange', recheck);
    };
  }, [api, guest, revision, storage]);

  useEffect(() => {
    if (!accountId) {
      setStore(null);
      return;
    }
    const accountStore = createAccountStore({
      accountId, storage, catalog, api,
      onSessionChanged() {
        clearAccountSnapshot(storage, accountId);
        setProfile(null);
        retry();
      },
    });
    setStore({ accountId, value: accountStore });
    const synchronize = () => { void accountStore.flush(); };
    const onStorage = event => accountStore.storageChanged(event.key);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') synchronize();
    };
    synchronize();
    window.addEventListener('online', synchronize);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      accountStore.dispose();
      window.removeEventListener('online', synchronize);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [accountId, api, catalog, retry, storage]);

  const accountStore = accountId && store?.accountId === accountId ? store.value : null;

  async function signOut({ discard = false } = {}) {
    if (!accountId) return true;
    let timeout;
    if (!discard && accountStore?.pendingCount()) {
      try {
        await Promise.race([
          accountStore.flush(),
          new Promise(resolve => { timeout = setTimeout(resolve, 5_000); }),
        ]);
      } finally {
        clearTimeout(timeout);
      }
      if (accountStore.pendingCount()) return false;
    }
    await api.signOut();
    accountStore?.dispose();
    clearAccountStorage(storage, accountId);
    setProfile(null);
    sessionSignal(storage);
    return true;
  }

  function forgetAccount() {
    accountStore?.dispose();
    if (accountId) clearAccountStorage(storage, accountId);
    setProfile(null);
    sessionSignal(storage);
  }

  function migrationSeen() {
    try {
      return Boolean(accountId && storage.getItem(importKey(accountId)));
    } catch {
      return false;
    }
  }

  function markMigrationSeen() {
    if (accountId) writeJSON(storage, importKey(accountId), true);
  }

  // The repository's Vite server supports standalone guest learning before
  // discovery. A configured deployment waits for the actual session identity.
  const standaloneDevelopment = import.meta.env.DEV && configuration === undefined;
  const sessionUnavailable = Boolean(fault && !profile);
  const guestCanSave = !fault && (sessionReady || standaloneDevelopment) && configuration?.guestAccess !== false;
  const learning = profile ? accountStore : guestCanSave ? guest : null;

  return {
    api, configuration, profile, accountId, sessionReady, sessionUnavailable, fault, retry,
    learning,
    view: !learning
      ? { progress: {}, records: {}, sync: sessionUnavailable ? 'attention' : 'loading' }
      : view,
    guest, guestView, accountStore, migrationSeen, markMigrationSeen, signOut, forgetAccount,
  };
}
