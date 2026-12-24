import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import files from './figures/files.jsx';
import operation from './figures/operation.jsx';
import products from './figures/products.jsx';
import sources from './figures/sources.jsx';
import tables from './figures/tables.jsx';
import time from './figures/time.jsx';

const drawings = { ...sources, ...tables, ...files, ...time, ...operation, ...products };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
