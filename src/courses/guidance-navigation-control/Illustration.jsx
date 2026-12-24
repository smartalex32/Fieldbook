import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import control from './figures/control.jsx';
import design from './figures/design.jsx';
import loops from './figures/loops.jsx';
import motion from './figures/motion.jsx';
import navigation from './figures/navigation.jsx';
import response from './figures/response.jsx';
import tracking from './figures/tracking.jsx';

const drawings = { ...motion, ...loops, ...response, ...control, ...design, ...navigation, ...tracking };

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
