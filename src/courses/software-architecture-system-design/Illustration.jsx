import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import boundaries from './figures/boundaries.jsx';
import structure from './figures/structure.jsx';
import communication from './figures/communication.jsx';
import operation from './figures/operation.jsx';
import decisions from './figures/decisions.jsx';
import evolution from './figures/evolution.jsx';

const drawings = { ...boundaries, ...structure, ...communication, ...operation, ...decisions, ...evolution };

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
