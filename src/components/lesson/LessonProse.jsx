import React, { lazy, Suspense } from 'react';
import { LessonText } from './LessonText.jsx';

const LessonMarkdown = lazy(() => import('./LessonMarkdown.jsx'));

export default function LessonProse({ text, markdown }) {
  if (!markdown) {
    return text.split(/\n\s*\n/).map((paragraph, index) => (
      <p key={index}><LessonText>{paragraph}</LessonText></p>
    ));
  }
  return (
    <Suspense fallback={<span hidden data-loading />}>
      <LessonMarkdown text={text} />
    </Suspense>
  );
}
