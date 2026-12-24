import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import associations from './figures/associations.jsx';
import comparison from './figures/comparison.jsx';
import delivery from './figures/delivery.jsx';
import encoding from './figures/encoding.jsx';
import questions from './figures/questions.jsx';
import space from './figures/space.jsx';
import time from './figures/time.jsx';

const drawings = { ...questions, ...encoding, ...associations, ...time, ...space, ...comparison, ...delivery };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
