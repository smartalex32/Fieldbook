import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { hosts } from './figures/hosts.jsx';
import { paths } from './figures/paths.jsx';
import { cloud } from './figures/cloud.jsx';
import { reliability } from './figures/reliability.jsx';
import { economics, study } from './figures/economics.jsx';

const catalogue = { ...hosts, ...paths, ...cloud, ...reliability, ...economics, ...study };

export default function Illustration({ lesson, figure = lesson.mainFigure }) {
  const [title, caption, height, Drawing] = catalogue[figure];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}>
    <Drawing />
  </StaticFigure>;
}
