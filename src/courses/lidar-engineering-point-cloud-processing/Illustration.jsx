import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import instruments from './figures/instruments.jsx';
import processing from './figures/processing.jsx';
import products from './figures/products.jsx';
import ranging from './figures/ranging.jsx';

const drawings = { ...ranging, ...instruments, ...processing, ...products };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
