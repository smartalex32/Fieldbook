import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { workloads } from './figures/workloads.jsx';
import { placement } from './figures/placement.jsx';

import { access } from './figures/access.jsx';
import { defence } from './figures/defence.jsx';
import { delivery } from './figures/delivery.jsx';
import { recovery } from './figures/recovery.jsx';

const catalogue = { ...workloads, ...placement, ...access, ...defence, ...delivery, ...recovery };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, Drawing] = catalogue[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    <Drawing />
  </StaticFigure>;
}
