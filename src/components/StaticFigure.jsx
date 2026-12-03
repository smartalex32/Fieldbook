import React, { useId } from 'react';
import { LessonText } from '../LessonText.jsx';

export default function StaticFigure({ title, caption, viewBox = '0 0 560 190', children }) {
  const labelId = useId();
  const descriptionId = useId();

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
      </figcaption>
    </figure>
  );
}
