import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import bench from './figures/bench.jsx';
import detection from './figures/detection.jsx';
import emission from './figures/emission.jsx';
import integration from './figures/integration.jsx';
import light from './figures/light.jsx';
import metrology from './figures/metrology.jsx';
import transport from './figures/transport.jsx';

const drawings = { ...light, ...bench, ...emission, ...transport, ...detection, ...metrology, ...integration };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
