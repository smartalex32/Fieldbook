import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import foundations from './figures/foundations.jsx';
import approximation from './figures/approximation.jsx';
import dynamics from './figures/dynamics.jsx';

const drawings = { ...foundations, ...approximation, ...dynamics };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, draw] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    {draw()}
  </StaticFigure>;
}
