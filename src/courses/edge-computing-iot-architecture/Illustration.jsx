import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import budgets from './figures/budgets.jsx';
import copies from './figures/copies.jsx';
import data from './figures/data.jsx';
import fleet from './figures/fleet.jsx';
import inference from './figures/inference.jsx';
import outages from './figures/outages.jsx';
import protocols from './figures/protocols.jsx';
import systems from './figures/systems.jsx';
import tiers from './figures/tiers.jsx';
import trust from './figures/trust.jsx';

const drawings = { ...tiers, ...budgets, ...data, ...inference, ...protocols, ...outages, ...copies, ...trust, ...fleet, ...systems };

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
