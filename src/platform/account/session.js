export function safeReturnHash(hash) {
  // Accept current and legacy Fieldbook fragment routes, including route query parameters.
  if (typeof hash !== 'string' || hash.length > 1_024) return '#courses';
  const route = /^#([a-z0-9-]+)(?:\/[a-z0-9-]+)*(?:\?[a-z0-9_=&.%+-]+)?$/i.exec(hash);
  return route && route[0] === hash && route[1].toLowerCase() !== 'sign-in' ? hash : '#courses';
}

export function signInHref(returnHash) {
  return '#sign-in?return=' + encodeURIComponent(safeReturnHash(returnHash));
}

export function providerLabel(configuration) {
  // /api/me does not identify which provider established the session.
  const providers = configuration?.providers;
  return providers?.length === 1 ? providers[0].name : 'Identity provider';
}

export function accountError(error, fallback) {
  if (error?.code === 'fresh_session_required') return 'Sign in again to continue.';
  if (error?.code === 'account_changed' || error?.status === 401) {
    return 'Your session changed. Refresh the page and try again.';
  }
  return fallback;
}
