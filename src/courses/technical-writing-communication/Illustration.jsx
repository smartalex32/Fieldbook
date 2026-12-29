import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import EvidenceLedger from './EvidenceLedger.jsx';
import { diagrams } from './content/diagrams.js';
import { runs } from './content/parkline.js';
import briefings from './figures/briefings.jsx';
import evidence from './figures/evidence.jsx';
import handoffs from './figures/handoffs.jsx';
import writing from './figures/writing.jsx';

const drawings = { ...writing, ...handoffs, ...evidence, ...briefings };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <>
    <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>
    {figure === 'a-gap-that-stays-visible' && <EvidenceLedger runs={Object.values(runs)} />}
  </>;
}
