import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RefreshCw, Shield } from 'lucide-react';
import mark from '../../assets/fieldbook.svg';
import { Banner } from './feedback.jsx';
import { safeReturnHash } from './session.js';

const returnKey = 'fieldbook-auth-return';

function savedReturn() {
  try {
    return sessionStorage.getItem(returnKey);
  } catch {
    return null;
  }
}

export function SignInPage({ platform, returnHash }) {
  const title = useRef(null);
  const [opening, setOpening] = useState(null);
  const [failed, setFailed] = useState(false);
  const { api, configuration, fault, retry } = platform;
  const destination = safeReturnHash(returnHash ?? savedReturn());
  const guestAccess = configuration === null || configuration?.guestAccess === true;
  const callbackError = new URLSearchParams(window.location.search).has('error')
    || new URLSearchParams(window.location.hash.split('?')[1]).has('error');

  useLayoutEffect(() => title.current.focus(), []);

  useEffect(() => {
    function restore(event) {
      if (event.persisted) setOpening(null);
    }
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  async function chooseProvider(id) {
    if (opening !== null) return;
    setOpening(id);
    setFailed(false);
    try {
      try { sessionStorage.setItem(returnKey, destination); } catch {
        // The provider callback still carries the return destination on success.
      }
      const redirect = await api.signIn(id, '/?fieldbookAuth=1' + destination);
      window.location.assign(redirect);
    } catch {
      setFailed(true);
      setOpening(null);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <img className="home-mark auth-mark" src={mark} alt="" width="40" height="40" />
        <h1 id="auth-title" ref={title} tabIndex={-1}>Sign in to Fieldbook</h1>
        <p>{configuration?.guestAccess === false
          ? 'This Fieldbook is available to signed-in members of your organization.'
          : 'Keep your lesson progress, practice results and saved paths in sync across devices.'}</p>
        {(failed || callbackError) && (
          <Banner tone="error">
            <strong>Fieldbook couldn’t sign you in.</strong>
            <p>Try a sign-in option again or ask your administrator which to use.</p>
          </Banner>
        )}
        {fault && (
          <Banner tone="error" action={<button type="button" className="button" onClick={retry}>Retry</button>}>
            <strong>Sign-in options couldn’t be loaded.</strong>
          </Banner>
        )}
        {configuration?.providers.length > 0 && (
          <ul className="provider-list" aria-label="Sign-in options">
            {configuration.providers.map(({ id, name, kind }) => (
              <li key={id}>
                <button type="button" className="provider-button" disabled={opening !== null && opening !== id}
                  aria-busy={opening === id} aria-disabled={opening === id || undefined}
                  onClick={() => void chooseProvider(id)}>
                  <span className="provider-mark" aria-hidden="true">
                    {opening === id ? <RefreshCw size={13} /> :
                      kind === 'oidc' ? <Shield size={13} /> : kind === 'github' ? 'GH' : 'G'}
                  </span>
                  {opening === id ? 'Opening ' + name + '…' : 'Continue with ' + name}
                </button>
              </li>
            ))}
          </ul>
        )}
        {configuration === undefined && !fault && <p role="status">Checking sign-in options…</p>}
        {configuration !== undefined && !configuration?.providers.length && <p>Sign-in is unavailable on this site.</p>}
        {guestAccess && (
          <div>
            {configuration?.providers.length > 0 && <div className="auth-divider">or</div>}
            <a className="button auth-guest" href={destination}>Continue without an account</a>
          </div>
        )}
        <p className="auth-fineprint">Fieldbook stores your profile and learning records. Administrators curate paths.
          Your learning records are private to your account.</p>
      </section>
    </div>
  );
}
