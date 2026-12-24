import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import clock from './figures/clock.jsx';
import filters from './figures/filters.jsx';
import spectra from './figures/spectra.jsx';
import systems from './figures/systems.jsx';

const drawings = { ...clock, ...systems, ...spectra, ...filters };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
