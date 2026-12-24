import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import distributed from './figures/distributed.jsx';
import equipment from './figures/equipment.jsx';
import faults from './figures/faults.jsx';
import grid from './figures/grid.jsx';
import network from './figures/network.jsx';
import operations from './figures/operations.jsx';
import phases from './figures/phases.jsx';
import stability from './figures/stability.jsx';

const drawings = { ...grid, ...phases, ...equipment, ...network, ...operations, ...stability, ...faults, ...distributed };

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
