import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import arm from './figures/arm.jsx';
import bodies from './figures/bodies.jsx';
import motion from './figures/motion.jsx';
import navigation from './figures/navigation.jsx';
import operations from './figures/operations.jsx';
import perception from './figures/perception.jsx';

const drawings = { ...bodies, ...arm, ...motion, ...perception, ...navigation, ...operations };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return (
    <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
      <Drawing />
    </StaticFigure>
  );
}
