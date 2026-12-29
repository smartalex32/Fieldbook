import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import motion from './figures/motion.jsx';
import Legacy from './Legacy.jsx';

import rotation from './figures/rotation.jsx';
import fluids from './figures/fluids.jsx';
import thermal from './figures/thermal.jsx';
const drawings = { ...thermal, ...fluids, ...rotation, ...motion };

export default function Illustration({ lesson, figure = lesson.figureId ?? lesson.id }) {
  if (!drawings[figure]) return <Legacy lesson={lesson} />;
  const [height, Drawing, title, caption] = drawings[figure];
  return (
    <StaticFigure fitPhone viewBox={'0 0 400 ' + height} title={title} caption={caption}>
      <Drawing />
    </StaticFigure>
  );
}
