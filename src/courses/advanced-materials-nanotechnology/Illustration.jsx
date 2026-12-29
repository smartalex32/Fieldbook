import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import carbon from './figures/carbon.jsx';
import manufacturing from './figures/manufacturing.jsx';
import foundations from './figures/foundations.jsx';
import Previous from './figures/previous.jsx';

const drawings = { ...foundations, ...manufacturing, ...carbon };

export default function Illustration({ lesson, figure = lesson.figureId ?? lesson.id }) {
  if (!drawings[figure]) return <Previous lesson={lesson} />;
  const [height, Drawing, title, caption] = drawings[figure];
  return (
    <StaticFigure fitPhone viewBox={'0 0 400 ' + height} title={title} caption={caption}>
      <Drawing />
    </StaticFigure>
  );
}
