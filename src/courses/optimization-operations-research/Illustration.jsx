import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import shift from './figures/shift.jsx';
import discrete from './figures/discrete.jsx';
import networks from './figures/networks.jsx';
import time from './figures/time.jsx';
import continuous from './figures/continuous.jsx';
import choices from './figures/choices.jsx';

const drawings = { ...shift, ...discrete, ...networks, ...time, ...continuous, ...choices };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, draw] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    {draw()}
  </StaticFigure>;
}
