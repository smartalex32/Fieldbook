import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import architecture from './figures/architecture.jsx';
import evaluation from './figures/evaluation.jsx';
import measurement from './figures/measurement.jsx';
import tailoring from './figures/tailoring.jsx';

const drawings = { ...architecture, ...tailoring, ...measurement, ...evaluation };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
