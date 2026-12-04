import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import './account.css';

export function Banner({ children, tone = 'neutral', action }) {
  const Icon = { error: CircleAlert, success: CircleCheck, warning: CircleAlert, neutral: Info }[tone];
  return (
    <div className="banner" data-tone={tone} role={tone === 'error' ? 'alert' : undefined}>
      <Icon size={18} aria-hidden="true" />
      <div>{children}</div>
      {action}
    </div>
  );
}

export function AccountDialog({ title, description, children, onCancel, busy, alert = false }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const id = useId();

  useLayoutEffect(() => {
    const panel = dialog.current;
    const opener = document.activeElement;
    panel.showModal();
    heading.current.focus();
    return () => {
      panel.close();
      if (opener?.isConnected && (document.activeElement === document.body || panel.contains(document.activeElement))) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  return createPortal(
    <dialog ref={dialog} className="dialog-backdrop account-dialog"
      role={alert ? 'alertdialog' : undefined}
      aria-labelledby={id + '-title'} aria-describedby={id + '-description'}
      onCancel={event => {
        event.preventDefault();
        if (!busy) onCancel();
      }}>
      <div className="dialog">
        <h2 ref={heading} tabIndex={-1} id={id + '-title'}>{title}</h2>
        <p id={id + '-description'}>{description}</p>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

export function AccountToast({ message, onDismiss }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!message || hovered || focused) return;
    const timeout = setTimeout(onDismiss, 6_000);
    return () => clearTimeout(timeout);
  }, [message, hovered, focused, onDismiss]);

  return createPortal(
    <div className="toast-region" role="status">
      {message && (
        <div className="toast" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
          <CircleCheck size={18} aria-hidden="true" />
          <span>{message}</span>
          <button type="button" className="icon-button" aria-label="Dismiss message" onClick={onDismiss}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
}
