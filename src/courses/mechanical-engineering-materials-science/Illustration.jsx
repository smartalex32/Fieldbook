import service from './figures/service.jsx';
import matter from './figures/matter.jsx';
import beams from './figures/beams.jsx';
import stress from './figures/stress.jsx';
import loads from './figures/loads.jsx';
import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import structures from './figures/structures.jsx';

const figures = { ...loads, ...stress, ...beams, ...structures, ...matter, ...service };

export default function Illustration({ lesson, figure = lesson.figureId }) {
  const drawing = figures[figure];
  return <StaticFigure fitPhone title={drawing.title} caption={drawing.caption} viewBox={drawing.viewBox}>
    {drawing.body()}
  </StaticFigure>;
}
