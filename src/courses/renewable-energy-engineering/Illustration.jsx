import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import accounting from './figures/accounting.jsx';
import alternative from './figures/alternative.jsx';
import decisions from './figures/decisions.jsx';
import moving from './figures/moving.jsx';
import operations from './figures/operations.jsx';
import projects from './figures/projects.jsx';
import solar from './figures/solar.jsx';
import storage from './figures/storage.jsx';

const drawings = { ...accounting, ...solar, ...moving, ...alternative, ...projects, ...operations, ...storage, ...decisions };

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
