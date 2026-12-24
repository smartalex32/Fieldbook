import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import acquisition from './figures/acquisition.jsx';
import learning from './figures/learning.jsx';
import operators from './figures/operators.jsx';
import views from './figures/views.jsx';

const drawings = { ...acquisition, ...operators, ...views, ...learning };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
