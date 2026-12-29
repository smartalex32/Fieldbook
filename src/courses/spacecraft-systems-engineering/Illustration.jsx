import React, { useId, useState } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';
import lake from './figures/lake.jsx';
import architecture from './figures/architecture.jsx';
import budgets from './figures/budgets.jsx';
import resources from './figures/resources.jsx';
import structures from './figures/structures.jsx';
import power from './figures/power.jsx';
import thermal from './figures/thermal.jsx';
import attitude from './figures/attitude.jsx';
import avionics from './figures/avionics.jsx';
import propulsion from './figures/propulsion.jsx';
import integration from './figures/integration.jsx';
import dependability from './figures/dependability.jsx';
import small from './figures/small.jsx';
import trades from './figures/trades.jsx';
import './illustration.css';

const drawings = { ...lake, ...architecture, ...resources, ...structures, ...power, ...thermal, ...attitude, ...avionics, ...propulsion, ...integration, ...dependability, ...small, ...trades, ...budgets };

const paths = [
  ['all', 'All paths'], ['power', 'Electrical power'], ['data', 'Digital data'],
  ['physical', 'Mechanical and thermal'],
];

export default function Illustration({ lesson, figure = lesson.figureId ?? lesson.id }) {
  const [path, setPath] = useState('all');
  const pathGroup = useId();
  if (!Object.hasOwn(drawings, figure)) {
    return null;
  }
  const [height, Drawing] = drawings[figure];
  const [title, caption] = diagrams[figure];
  return <>
    {figure === 'payload-and-bus' && <fieldset className="spacecraft-figure-control">
      <legend>Emphasise a bus interface</legend>
      {paths.map(([key, label]) => <label key={key} data-checked={path === key || undefined}>
        <input type="radio" name={pathGroup} value={key} checked={path === key} onChange={() => setPath(key)} />
        {label}
      </label>)}
    </fieldset>}
    <div className="spacecraft-figure">
      <StaticFigure title={title} caption={caption} fitPhone viewBox={'0 0 400 ' + height}>
        <Drawing selection={path} />
      </StaticFigure>
    </div>
  </>;
}
