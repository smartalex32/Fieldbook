import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import motion from './figures/motion.jsx';
import rotation from './figures/rotation.jsx';
import fluids from './figures/fluids.jsx';
import thermal from './figures/thermal.jsx';
import optics from './figures/optics.jsx';
import waves from './figures/waves.jsx';
import evidence from './figures/evidence.jsx';

const drawings = { ...evidence, ...optics, ...waves, ...thermal, ...fluids, ...rotation, ...motion };

export default function Illustration({ lesson, figure = lesson.figureId ?? lesson.id }) {
  const [height, Drawing, title, caption] = drawings[figure];
  return (
    <StaticFigure fitPhone viewBox={'0 0 400 ' + height} title={title} caption={caption}>
      <Drawing />
    </StaticFigure>
  );
}
