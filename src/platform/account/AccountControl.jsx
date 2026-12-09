import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  BookMarked, Bookmark, CircleCheck, CloudOff, LogOut, MessageSquare, RefreshCw, Route, Settings,
  TriangleAlert, UserRound,
} from 'lucide-react';
import { AccountDialog, Banner } from './feedback.jsx';
import { announceAccount } from './GuestImport.jsx';
import { accountError, providerLabel, signInHref } from './session.js';

const syncStates = {
  saved: { state: 'synced', Icon: CircleCheck, message: 'Progress saved to your account.' },
  saving: { state: 'syncing', Icon: RefreshCw, label: 'Saving progress', message: 'Saving progress…' },
  loading: { state: 'loading', Icon: RefreshCw, message: 'Checking your saved progress…' },
  offline: {
    state: 'offline', Icon: CloudOff, label: 'Offline',
    message: 'Changes are kept on this device and will sync when the connection returns.',
  },
  attention: { state: 'error', Icon: TriangleAlert, label: 'Sync needs attention', message: 'Sync needs attention.' },
};

export function AccountSync({ platform, inMenu = false, onRetry }) {
  const { accountStore, view } = platform;
  const status = syncStates[view.sync] ?? syncStates.loading;
  const { Icon, state, message } = status;
  const [retrying, setRetrying] = useState(false);
  const retryable = state === 'error' || state === 'offline';
  const retry = retryable && (
    <button type="button" className="button button-quiet" role={inMenu ? 'menuitem' : undefined}
      tabIndex={inMenu ? -1 : undefined} disabled={retrying} onClick={async () => {
        onRetry?.();
        setRetrying(true);
        try {
          await accountStore.flush();
        } finally {
          setRetrying(false);
        }
      }}>
      {retrying ? 'Retrying…' : 'Retry'}
    </button>
  );
  const text = view.notice || message;
  if (inMenu) {
    return (
      <div className="sync-line" data-sync={state}>
        <Icon size={15} aria-hidden="true" />
        <span role="status">{state === 'offline' && 'Offline. '}{text}</span>
        {retry}
      </div>
    );
  }
  const tone = { synced: 'success', offline: 'warning', error: 'error' }[state] ?? 'neutral';
  return (
    <Banner tone={tone} action={retry}>
      <strong role={tone === 'error' ? undefined : 'status'}>{state === 'offline' ? 'Offline. ' : ''}{text}</strong>
    </Banner>
  );
}

export function useAccountSignOut(platform) {
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function finish(discard) {
    setError('');
    setBusy(true);
    try {
      if (await platform.signOut({ discard })) {
        setPending(null);
        announceAccount(discard ? 'Signed out. Unsynced changes were discarded.' : 'Signed out.');
        if (window.location.hash.startsWith('#admin/')) window.location.hash = '#courses';
      } else {
        setError('Your changes couldn’t sync. Try again, or cancel and stay signed in.');
        setPending(platform.accountStore?.pendingCount() || pending);
      }
    } catch (failure) {
      setError(accountError(failure, 'Fieldbook couldn’t sign you out. Try again.'));
    } finally {
      setBusy(false);
    }
  }

  function start() {
    if (busy) return false;
    setError('');
    const count = platform.accountStore?.pendingCount() ?? 0;
    if (count) setPending(count);
    else void finish(false);
    return count > 0;
  }

  const dialog = pending !== null && (
    <AccountDialog alert title={pending === 1 ? '1 change hasn’t synced yet' : pending + ' changes haven’t synced yet'}
      description="If you sign out before syncing, these changes will be removed from this browser before they reach your account."
      busy={busy} onCancel={() => setPending(null)}>
      {error && <Banner tone="error">{error}</Banner>}
      <div className="dialog-actions">
        <button type="button" className="button" disabled={busy} onClick={() => setPending(null)}>Cancel</button>
        <button type="button" className="button button-danger" disabled={busy} onClick={() => void finish(true)}>Sign out anyway</button>
        <button type="button" className="button button-primary" disabled={busy} aria-busy={busy}
          onClick={() => void finish(false)}>
          <RefreshCw size={16} aria-hidden="true" />{busy ? 'Signing out…' : 'Sync and sign out'}
        </button>
      </div>
    </AccountDialog>
  );

  return {
    start, busy, dialog,
    error: pending === null && error,
  };
}

export function AccountControl({ platform, hash }) {
  const { profile, configuration } = platform;
  return profile
    ? <MemberControl key={profile.user.id} platform={platform} hash={hash} />
    : configuration?.guestAccess !== false && configuration?.providers.length > 0 && !/^#sign-in(?:\?|$)/.test(hash)
      ? <a className="button button-large sign-in-button" href={signInHref(hash)}><UserRound size={16} aria-hidden="true" />Sign in</a>
      : null;
}

function MemberControl({ platform, hash }) {
  const { profile, configuration, view } = platform;
  const { user, roles } = profile;
  const ref = useRef(null);
  const toggle = useRef(null);
  const menu = useRef(null);
  const first = useRef(null);
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [showSaving, setShowSaving] = useState(false);
  const signOut = useAccountSignOut(platform);
  const name = user.name.trim() || user.email;
  const initials = name.split(/\s+/u).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  const { Icon, state, label } = syncStates[view.sync] ?? syncStates.loading;

  useLayoutEffect(() => {
    if (open) first.current?.focus();
  }, [open]);

  useEffect(() => setOpen(false), [hash]);

  useEffect(() => {
    if (state !== 'syncing') {
      setShowSaving(false);
      return;
    }
    const timer = setTimeout(() => setShowSaving(true), 1_000);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!ref.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  function returnFocus() {
    toggle.current?.focus();
    setOpen(false);
  }

  function onMenuKey(event) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault();
      returnFocus();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = [...menu.current.querySelectorAll('[role="menuitem"]:not(:disabled)')];
    const current = items.indexOf(document.activeElement);
    const offset = event.key === 'ArrowUp' ? -1 : 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 :
      (current + offset + items.length) % items.length;
    items[next]?.focus();
  }

  return (
    <div className="account-wrap" ref={ref}>
      <button type="button" ref={toggle} className="button button-large account-button"
        aria-label={'Account: ' + name + (label ? ', ' + label : '')}
        aria-haspopup="menu" aria-controls={open ? menuId : undefined} aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (open) first.current?.focus();
            else setOpen(true);
          }
        }}>
        <span className="account-avatar" aria-hidden="true">{initials}</span>
        {label && (state !== 'syncing' || showSaving) && (
          <span className="sync-badge" data-sync={state} aria-hidden="true"><Icon size={10} /></span>
        )}
      </button>
      {open && (
        <div className="menu-popover">
          <div className="menu-header">
            <span className="menu-provider">{providerLabel(configuration)}</span>
            <strong>{name}</strong><small>{user.email}</small>
          </div>
          <div role="menu" aria-label="Account options" id={menuId} ref={menu} onKeyDown={onMenuKey}>
            <AccountSync platform={platform} inMenu onRetry={() => first.current?.focus()} />
            {signOut.error && <Banner tone="error">{signOut.error}</Banner>}
            <ul className="menu-list" role="none">
              <li role="none"><a ref={first} className="menu-item" href="#learning" role="menuitem" tabIndex={-1}
                onClick={returnFocus}><BookMarked size={16} aria-hidden="true" />My learning</a></li>
              <MenuLink href="#paths?saved=1" icon={Bookmark} onSelect={returnFocus}>Saved paths</MenuLink>
              <MenuLink href="#account" icon={Settings} onSelect={returnFocus}>Account &amp; preferences</MenuLink>
              {roles.includes('admin') && (
                <>
                  <li className="menu-separator" role="separator" />
                  <MenuLink href="#admin/paths" icon={Route} onSelect={returnFocus}>Manage learning paths</MenuLink>
                  <MenuLink href="#admin/suggestions" icon={MessageSquare} onSelect={returnFocus}>Path suggestions</MenuLink>
                </>
              )}
              <li className="menu-separator" role="separator" />
              <li role="none">
                <button type="button" className="menu-item" role="menuitem" tabIndex={-1}
                  disabled={!platform.accountStore || signOut.busy}
                  onClick={() => { if (signOut.start()) returnFocus(); }}>
                  <LogOut size={16} aria-hidden="true" />{signOut.busy ? 'Signing out…' : 'Sign out'}
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}
      {signOut.dialog}
    </div>
  );
}

function MenuLink({ href, icon: Icon, children, onSelect }) {
  return (
    <li role="none">
      <a className="menu-item" role="menuitem" tabIndex={-1} href={href} onClick={onSelect}>
        <Icon size={16} aria-hidden="true" />{children}
      </a>
    </li>
  );
}
