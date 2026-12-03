import React, { memo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export default memo(function LessonEquation({ math, displayMode }) {
  const html = katex.renderToString(math, { displayMode, throwOnError: false });
  return (
    <span className={displayMode ? 'lesson-equation equation-display' : 'lesson-equation'}
          dangerouslySetInnerHTML={{ __html: html }} />
  );
});
