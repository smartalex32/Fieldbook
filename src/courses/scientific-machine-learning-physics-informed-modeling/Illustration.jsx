import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import heat from './figures/heat.jsx';
import surrogates from './figures/surrogates.jsx';
import rules from './figures/rules.jsx';
import fields from './figures/fields.jsx';
import release from './figures/release.jsx';

const drawings = { ...heat, ...surrogates, ...rules, ...fields, ...release };

export default function Illustration({ lesson, figure = lesson.id }) {
  if (!Object.hasOwn(diagrams, figure)) return null;
  const [title, caption] = diagrams[figure];
  const [height, Drawing] = drawings[figure];
  return <StaticFigure title={title} caption={caption} viewBox={'0 0 400 ' + height} fitPhone><Drawing /></StaticFigure>;
}
