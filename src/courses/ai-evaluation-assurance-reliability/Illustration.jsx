import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { TextSize } from './drawing.jsx';
import { diagrams } from './content/diagrams.js';
import comparison from './figures/comparison.jsx';
import evidence from './figures/evidence.jsx';
import judgement from './figures/judgement.jsx';
import release from './figures/release.jsx';
import scores from './figures/scores.jsx';
import trace from './figures/trace.jsx';

const drawings = { ...evidence, ...scores, ...trace, ...judgement, ...comparison, ...release };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing, textSize = 15] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <TextSize value={textSize}><Drawing /></TextSize>
  </StaticFigure>;
}
