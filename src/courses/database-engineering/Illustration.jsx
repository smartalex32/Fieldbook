import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import modeling from './figures/modeling.jsx';
import operations from './figures/operations.jsx';
import scale from './figures/scale.jsx';
import specialties from './figures/specialties.jsx';
import storage from './figures/storage.jsx';
import transactions from './figures/transactions.jsx';

const drawings = { ...modeling, ...storage, ...transactions, ...operations, ...scale, ...specialties };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
