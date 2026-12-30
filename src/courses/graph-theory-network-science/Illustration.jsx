import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import models from './figures/models.jsx';
import structure from './figures/structure.jsx';
import flows from './figures/flows.jsx';
import matrices from './figures/matrices.jsx';
import ranking from './figures/ranking.jsx';
import random from './figures/random.jsx';
import groups from './figures/groups.jsx';
import dynamics from './figures/dynamics.jsx';
import applications from './figures/applications.jsx';

const drawings = {
  ...models,
  ...structure,
  ...flows,
  ...matrices,
  ...ranking,
  ...random,
  ...groups,
  ...dynamics,
  ...applications,
};

// Preserve the original illustration keys for existing links.
drawings['erdos-renyi'] = drawings['pair-lottery'];
drawings['network-practice'] = drawings['snapshot-check'];

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, Drawing] = drawings[figure];
  return (
    <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
      <Drawing />
    </StaticFigure>
  );
}
