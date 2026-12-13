import React, { useId, useRef, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { LessonText } from './lesson/LessonText.jsx';
import { scrollHorizontally } from './scroll-horizontal.js';

export default function StaticFigure({ title, caption, viewBox = '0 0 560 190', fitPhone = false, children }) {
  const labelId = useId();
  const descriptionId = useId();
  const expandedDescriptionId = descriptionId + '-large';
  const zoomHintId = descriptionId + '-pan';
  const trigger = useRef(null);
  const dialog = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  return (
    <figure className="static-illustration" data-fit-phone={fitPhone || undefined}>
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
          setZoomed(false);
          trigger.current?.focus({ preventScroll: true });
        }}>
        <div className="figure-dialog-heading">
          <strong id={labelId + '-large'}>{title}</strong>
          <div className="figure-dialog-controls">
            {expanded && <button className="button" type="button"
              aria-label={zoomed ? 'Fit diagram to screen' : 'Zoom in on diagram'}
              onClick={() => setZoomed(value => !value)}>
              {zoomed ? <ZoomOut size={19} aria-hidden="true" /> : <ZoomIn size={19} aria-hidden="true" />}
            </button>}
            <button className="button" type="button" aria-label="Close expanded diagram"
              onClick={() => dialog.current.close()}><span aria-hidden="true">×</span></button>
          </div>
        </div>
        {expanded && <>
          <div className="figure-zoom" data-zoomed={zoomed} tabIndex={zoomed ? 0 : undefined}
            role="region" aria-label="Expanded diagram" aria-describedby={zoomed ? zoomHintId : undefined}
            onKeyDown={zoomed ? scrollHorizontally : undefined}>
            <svg viewBox={viewBox} role="img" aria-labelledby={labelId + '-large'} aria-describedby={expandedDescriptionId}>
              {children}
            </svg>
          </div>
          {zoomed && <span className="visually-hidden" id={zoomHintId}>Use Left and Right to pan, or Home and End to reach an edge.</span>}
          <p id={expandedDescriptionId} className="figure-dialog-caption"><LessonText definitions={false}>{caption}</LessonText></p>
        </>}
      </dialog>
    </figure>
  );
}
