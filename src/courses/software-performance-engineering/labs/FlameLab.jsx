import React, { useState } from 'react';
import { Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { flameFrames, stacks } from './models.js';

const views = {
  cpu: { label: 'CPU stacks', unit: 'samples' },
  wait: { label: 'Waiting stacks', unit: 'ms of wait' },
};

export default function FlameLab() {
  const [view, setView] = useState('cpu');
  const [selected, setSelected] = useState('request');
  const frames = flameFrames(stacks[view]);
  const frame = frames.find(item => item.id === selected);
  const { unit } = views[view];

  return <>
    <div className="lab-controls">
      <label className="lab-control">Profile event
        <select value={view} onChange={event => {
          setView(event.target.value);
          setSelected('request');
        }}>
          {Object.entries(views).map(([key, { label }]) =>
            <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label className="lab-control">Call path
        <select value={selected} onChange={event => setSelected(event.target.value)}>
          {frames.map(item => <option key={item.id}>{item.id}</option>)}
        </select>
      </label>
    </div>
    <figure className="lab-figure">
      <svg viewBox="0 0 480 140" role="img" aria-label={`${views[view].label} flame graph. Root at bottom. Width represents ${unit}.`}
        style={{ display: 'block', width: '100%' }}>
        {frames.map(item => {
          const x = 10 + item.start * 4.6;
          const y = 100 - item.depth * 44;
          const width = item.weight * 4.6 - 2;
          const active = item.id === selected;
          return <g key={item.id} onClick={() => setSelected(item.id)} style={{ cursor: 'pointer' }}>
            <title>{item.id}, {item.weight} inclusive and {item.self} self {unit}</title>
            <rect x={x} y={y} width={width} height="35" rx="2"
              fill={active ? 'var(--accent)' : 'var(--panel)'} stroke={active ? 'var(--text)' : color.teal} strokeWidth="2" />
            {width > item.name.length * 8 && <text x={x + width / 2} y={y + 23}
              fill={active ? 'var(--accent-ink)' : 'var(--text)'} textAnchor="middle" fontSize="16">{item.name}</text>}
          </g>;
        })}
      </svg>
      <figcaption>Synthetic stacks. Horizontal position groups paths. It does not show elapsed time. The call path list gives keyboard access to every frame.</figcaption>
    </figure>
    <Metrics items={[
      ['Inclusive', `${frame.weight} ${unit}`],
      ['Self', `${frame.self} ${unit}`],
      ['Selected share', `${100 * frame.weight / frames[0].weight}%`],
    ]} />
  </>;
}
