import evidence from './figures/evidence.jsx';
import patterns from './figures/patterns.jsx';
import mechanical from './figures/mechanical.jsx';
import inspection from './figures/inspection.jsx';
import investigation from './figures/investigation.jsx';
import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const figures = { ...evidence, ...patterns, ...mechanical, ...inspection, ...investigation };
export default function Illustration({ lesson, figure = lesson.figureId }) {
  const { title, caption, viewBox, body } = figures[figure];
  return (
    <StaticFigure fitPhone title={title} caption={caption} viewBox={viewBox}>
      {body()}
    </StaticFigure>
  );
}
