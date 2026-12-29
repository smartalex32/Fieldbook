import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import Original from './Original.jsx';
import receiving from './figures/receiving.jsx';

const drawings = { ...receiving };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  if (!figure) return <Original lesson={lesson} />;
  const [height, Drawing, title, caption] = drawings[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    <Drawing />
  </StaticFigure>;
}
