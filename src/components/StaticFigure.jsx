import React, { useId, useRef, useState } from 'react';
import { LessonText } from './lesson/LessonText.jsx';

export default function StaticFigure({ title, caption, viewBox = '0 0 560 190', children }) {
  const labelId = useId();
  const descriptionId = useId();
  const trigger = useRef(null);
  const dialog = useRef(null);
  const [expanded, setExpanded] = useState(false);

  return (
    <figure className="static-illustration">
      <svg viewBox={viewBox} role="img" aria-labelledby={labelId} aria-describedby={descriptionId}
           style={{ display: 'block', width: '100%', height: 'auto', background: 'var(--plot)' }}>
        <title id={labelId}>{title}</title>
        {children}
      </svg>
      <figcaption id={descriptionId}>
        <strong><LessonText>{title}</LessonText></strong>
        <p><LessonText>{caption}</LessonText></p>
        <button type="button" className="button expand-figure" ref={trigger} onClick={() => {
          setExpanded(true);
          dialog.current.showModal();
        }}><span aria-hidden="true">↗</span> Expand diagram</button>
      </figcaption>
      <dialog className="figure-dialog" ref={dialog} aria-labelledby={labelId + '-large'}
        onClose={() => {
          setExpanded(false);
          trigger.current?.focus({ preventScroll: true });
        }}>
        <div className="figure-dialog-heading">
          <strong id={labelId + '-large'}>{title}</strong>
          <button className="button" type="button" aria-label="Close expanded diagram"
            onClick={() => dialog.current.close()}><span aria-hidden="true">×</span></button>
        </div>
        {expanded && (
          <div className="figure-zoom" tabIndex={0} role="region" aria-label="Expanded diagram">
            <svg viewBox={viewBox} role="img" aria-labelledby={labelId + '-large'}>{children}</svg>
          </div>
        )}
      </dialog>
    </figure>
  );
}
