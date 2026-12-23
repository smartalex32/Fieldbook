import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import internet from './figures/internet.jsx';
import local from './figures/local.jsx';
import operations from './figures/operations.jsx';
import transport from './figures/transport.jsx';

const drawings = { ...local, ...internet, ...transport, ...operations };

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
