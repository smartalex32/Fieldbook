import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import displays from './figures/displays.jsx';
import evaluation from './figures/evaluation.jsx';
import foundations from './figures/foundations.jsx';
import interaction from './figures/interaction.jsx';
import operations from './figures/operations.jsx';
import research from './figures/research.jsx';
import delivery from './figures/delivery.jsx';

const drawings = { ...foundations, ...research, ...interaction, ...delivery, ...displays, ...operations, ...evaluation };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
