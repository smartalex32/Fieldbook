import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import atmosphere from './figures/atmosphere.jsx';
import boundaries from './figures/boundaries.jsx';
import decisions from './figures/decisions.jsx';
import ecology from './figures/ecology.jsx';
import evidence from './figures/evidence.jsx';
import numerics from './figures/numerics.jsx';
import transport from './figures/transport.jsx';
import water from './figures/water.jsx';

const drawings = { ...boundaries, ...water, ...atmosphere, ...ecology, ...transport, ...numerics, ...evidence, ...decisions };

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
