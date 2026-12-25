import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import detectors from './figures/detectors.jsx';
import evidence from './figures/evidence.jsx';
import light from './figures/light.jsx';
import optics from './figures/optics.jsx';
import scene from './figures/scene.jsx';

const drawings = { ...light, ...optics, ...detectors, ...scene, ...evidence };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
