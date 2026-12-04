import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Archive, CircleAlert, CircleCheck, CircleDot, FolderOpen, Pencil, Shield, TriangleAlert, X } from 'lucide-react';

export function useAdminData(request, url) {
  const [result, setResult] = useState({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    request(url, { signal: controller.signal }).then(
      data => { if (!controller.signal.aborted) setResult({ url, attempt, data }); },
      error => { if (!controller.signal.aborted) setResult({ url, attempt, error }); },
    );
    return () => controller.abort();
  }, [request, url, attempt]);
  const current = result.url === url && result.attempt === attempt ? result : {};
  return { ...current, reload: () => setAttempt(value => value + 1) };
}

export function useAdminAction(request) {
  const controller = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => () => {
    controller.current?.abort();
  }, []);

  async function run(work, success, onError = setError) {
    if (controller.current) return;
    const active = new AbortController();
    controller.current = active;
    setBusy(true);
    setError(null);
    const send = (url, options) => request(url, { ...options, signal: active.signal });
    try {
      const result = await work(send, active.signal);
      if (!active.signal.aborted) success?.(result);
    } catch (error) {
      if (!active.signal.aborted) onError(error);
    } finally {
      if (!active.signal.aborted) setBusy(false);
      controller.current = null;
    }
  }

  return { busy, error, setError, run };
}

export function Empty({ title, children, icon: Icon = FolderOpen }) {
  return (
    <section className="empty-state">
      <Icon aria-hidden="true" size={28} />
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function Loading() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div aria-busy="true" aria-label="Loading administration">
      {visible && <><div className="skeleton skeleton-line" /><div className="skeleton skeleton-card" /></>}
    </div>
  );
}

export function AccessDenied() {
  return <Empty icon={Shield} title="You don’t have access to this page"><a href="#courses">Back to catalog</a></Empty>;
}

export function AdminError({ error, retry }) {
  const signIn = error.status === 401 || error.code === 'fresh_session_required';
  if (!signIn && (error.status === 403 || error.code === 'account_changed')) return <AccessDenied />;
  if (error.status === 404) return <Empty title={error.message}><a href="#admin/paths">Back to paths</a></Empty>;
  return (
    <Banner tone="error" title={signIn ? 'Sign in to continue.' : error.message || 'Couldn’t complete the request.'}>
      {signIn
        ? <a className="button" href={'#sign-in?return=' + encodeURIComponent(window.location.hash)}>Sign in</a>
        : retry && <button type="button" className="button" onClick={retry}>Retry</button>}
    </Banner>
  );
}

export function Banner({ tone, title, children, actions }) {
  return (
    <div className="banner" data-tone={tone} role={tone === 'error' ? 'alert' : undefined}>
      <TriangleAlert aria-hidden="true" size={18} />
      <div><strong>{title}</strong>{children}</div>
      {actions && <div className="button-row">{actions}</div>}
    </div>
  );
}

export function FieldError({ id, children }) {
  return children && <p className="field-error" id={id} role="alert"><CircleAlert size={14} aria-hidden="true" />{children}</p>;
}

const statusInfo = {
  draft: ['Draft', 'draft', Pencil],
  published: ['Published', 'published', CircleCheck],
  archived: ['Archived', 'archived', Archive],
  open: ['New', 'progress', CircleDot],
  converted: ['Converted', 'complete', CircleCheck],
  dismissed: ['Dismissed', 'archived', Archive],
};

export function Status({ status }) {
  const [label, state, Icon] = statusInfo[status];
  return <span className="status" data-state={state}><Icon size={12} aria-hidden="true" />{label}</span>;
}

export function ViewTabs({ label, tabs, status, rows, href }) {
  return (
    <nav className="view-tabs" aria-label={label}>
      {tabs.map(([key, title]) => (
        <a key={key} href={href(key)} aria-current={key === status ? 'page' : undefined}>
          {title} <span className="nav-count">{rows.filter(row => row.status === key).length}</span>
        </a>
      ))}
    </nav>
  );
}

export function Confirmation({
  title, description, children, confirmText, onConfirm, onCancel, disabled, busy, danger, cancelText = 'Cancel',
}) {
  const modal = useRef(null);
  const heading = useRef(null);
  const cancel = useRef(null);
  const id = useId();
  useLayoutEffect(() => {
    const element = modal.current;
    const opener = document.activeElement;
    element.showModal();
    (danger ? cancel.current : heading.current)?.focus({ preventScroll: true });
    return () => {
      element.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [danger]);

  function trapFocus(event) {
    if (event.key !== 'Tab') return;
    const buttons = [...modal.current.querySelectorAll('button:not(:disabled), a[href]')];
    const first = buttons[0] ?? heading.current;
    const last = buttons.at(-1) ?? heading.current;
    if (event.shiftKey && (document.activeElement === first || document.activeElement === heading.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <dialog onKeyDown={trapFocus} ref={modal} className="admin-modal" role={danger ? 'alertdialog' : undefined}
      aria-modal="true" aria-labelledby={id} aria-describedby={id + '-description'}
      onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }}>
      <div className="dialog-backdrop">
        <div className="dialog">
          <h2 id={id} tabIndex={-1} ref={heading}>{title}</h2>
          <p id={id + '-description'}>{description}</p>
          {children}
          <div className="dialog-actions">
            <button type="button" className="button" ref={cancel} disabled={busy} onClick={onCancel}>{cancelText}</button>
            <button type="button" className={'button ' + (danger ? 'button-danger' : 'button-primary')}
              aria-disabled={busy || undefined} disabled={disabled} onClick={() => { if (!busy) onConfirm(); }}>
              {busy ? 'Working…' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export function ArchiveConfirmation({ path, onCancel, onConfirm, busy }) {
  return (
    <Confirmation danger title={'Archive “' + path.name + '”?'} onCancel={onCancel} onConfirm={onConfirm}
      confirmText="Archive path" busy={busy}
      description="The path will disappear from Learning paths. Learners keep all course progress." />
  );
}

export function AdminToast({ notice, onClose }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!notice || paused) return;
    const timer = setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [notice, paused, onClose]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {notice && <div className="toast" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
        <CircleCheck size={18} aria-hidden="true" /><span>{notice}</span>
        <button type="button" className="icon-button" aria-label="Dismiss notification" onClick={() => { setPaused(false); onClose(); }}><X aria-hidden="true" size={16} /></button>
      </div>}
    </div>
  );
}
