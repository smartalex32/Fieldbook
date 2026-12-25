import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import channels from './figures/channels.jsx';
import composition from './figures/composition.jsx';
import foundations from './figures/foundations.jsx';
import operations from './figures/operations.jsx';
import symmetric from './figures/symmetric.jsx';

const drawings = { ...foundations, ...symmetric, ...composition, ...channels, ...operations };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
