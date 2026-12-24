import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import curves from './figures/curves.jsx';
import evidence from './figures/evidence.jsx';
import filter from './figures/filter.jsx';
import frames from './figures/frames.jsx';
import streams from './figures/streams.jsx';
import trust from './figures/trust.jsx';
import weights from './figures/weights.jsx';

const drawings = { ...evidence, ...frames, ...weights, ...filter, ...streams, ...curves, ...trust };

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
