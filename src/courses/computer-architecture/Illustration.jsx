import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import datapath from './figures/datapath.jsx';
import decisions from './figures/decisions.jsx';
import isa from './figures/isa.jsx';
import logic from './figures/logic.jsx';
import memory from './figures/memory.jsx';
import multicore from './figures/multicore.jsx';
import parallel from './figures/parallel.jsx';
import pipeline from './figures/pipeline.jsx';
import prediction from './figures/prediction.jsx';
import translation from './figures/translation.jsx';

const drawings = { ...logic, ...isa, ...datapath, ...pipeline, ...prediction, ...memory, ...translation, ...multicore, ...parallel, ...decisions };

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
