import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import instruments from './figures/instruments.jsx';
import mapping from './figures/mapping.jsx';
import sound from './figures/sound.jsx';
import survey from './figures/survey.jsx';

const drawings = { ...sound, ...instruments, ...mapping, ...survey };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
