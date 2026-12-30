import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import balances from './figures/balances.jsx';
import physical from './figures/physical.jsx';
import computing from './figures/computing.jsx';
import evidence from './figures/evidence.jsx';

const drawings = { ...balances, ...physical, ...computing, ...evidence };

export default function Illustration({ lesson, figure = lesson.figureId }) {
  const [height, Drawing, title, caption] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    <Drawing />
  </StaticFigure>;
}
