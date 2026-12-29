import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import budget from './figures/budget.jsx';
import links from './figures/links.jsx';
import motion from './figures/motion.jsx';
import terrain from './figures/terrain.jsx';
import time from './figures/time.jsx';
import views from './figures/views.jsx';
import worlds from './figures/worlds.jsx';

const drawings = { ...time, ...worlds, ...motion, ...views, ...terrain, ...links, ...budget };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone>
    <Drawing />
  </StaticFigure>;
}
