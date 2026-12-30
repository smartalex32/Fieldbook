import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import frames from './figures/frames.jsx';
import turns from './figures/turns.jsx';
import earth from './figures/earth.jsx';
import station from './figures/station.jsx';

const drawings = { ...frames, ...turns, ...earth, ...station };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, draw] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    {draw()}
  </StaticFigure>;
}
