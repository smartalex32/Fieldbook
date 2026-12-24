import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import control from './figures/control.jsx';
import coordination from './figures/coordination.jsx';
import evidence from './figures/evidence.jsx';
import patterns from './figures/patterns.jsx';
import recovery from './figures/recovery.jsx';
import verification from './figures/verification.jsx';

const drawings = { ...control, ...patterns, ...coordination, ...evidence, ...recovery, ...verification };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
