import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import agents from './figures/agents.jsx';
import evidence from './figures/evidence.jsx';
import model from './figures/model.jsx';
import operation from './figures/operation.jsx';
import resources from './figures/resources.jsx';

const drawings = { ...model, ...resources, ...evidence, ...agents, ...operation };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
