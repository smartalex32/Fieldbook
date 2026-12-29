import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import backend from './figures/backend.jsx';
import engineering from './figures/engineering.jsx';
import execution from './figures/execution.jsx';
import intermediate from './figures/intermediate.jsx';
import languages from './figures/languages.jsx';
import memory from './figures/memory.jsx';
import names from './figures/names.jsx';
import optimise from './figures/optimise.jsx';
import scanning from './figures/scanning.jsx';
import trees from './figures/trees.jsx';

const drawings = { ...languages, ...scanning, ...trees, ...names, ...execution, ...intermediate, ...optimise, ...backend, ...memory, ...engineering };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
