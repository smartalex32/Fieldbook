import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import quantities from './figures/quantities.jsx';
import linear from './figures/linear.jsx';
import calculus from './figures/calculus.jsx';
import dynamics from './figures/dynamics.jsx';

const drawings = { ...quantities, ...linear, ...calculus, ...dynamics };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, draw] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    {draw()}
  </StaticFigure>;
}
