import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import principles from './figures/principles.jsx';
import construction from './figures/construction.jsx';
import collaboration from './figures/collaboration.jsx';
import data from './figures/data.jsx';
import change from './figures/change.jsx';

const drawings = { ...principles, ...construction, ...collaboration, ...data, ...change };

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
