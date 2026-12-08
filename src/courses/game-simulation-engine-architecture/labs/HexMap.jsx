import React from 'react';
import { color } from '../../../components/lab/PlotKit.jsx';
import { cellCoordinates } from '../examples/hex-world.js';
import './lab.css';

const radius = 12;
const terrainColors = { water: 'var(--plot)', land: 'var(--surface)', reed: color.teal, depot: color.amber };

function centre(cell) {
  const { q, r } = cellCoordinates(cell);
  return [16 + Math.sqrt(3) * radius * (q + r / 2), 16 + 1.5 * radius * r];
}

function corners(cell) {
  const [x, y] = centre(cell);
  return Array.from({ length: 6 }, (_, index) => {
    const angle = (index * 60 - 30) * Math.PI / 180;
    return (x + radius * Math.cos(angle)) + ',' + (y + radius * Math.sin(angle));
  }).join(' ');
}

export default function HexMap({ terrain, agents = [], goal, path = [], visited = [], onPick }) {
  const visitedIds = new Set(visited);
  return <svg viewBox="0 0 220 140" className="engine-plot engine-map" role="img"
    aria-label={'Reedbank axial hex map with crossed water, dotted reeds and square depot.'
      + (agents.length ? ' Workers are numbered.' : '') + (path.length > 1 ? ' A solid line marks the chosen route.' : '')}>
    {terrain.map((tile, cell) => {
      const [x, y] = centre(cell);
      const pickable = onPick && tile.kind !== 'water';
      return <g key={cell}>
        <polygon points={corners(cell)} fill={terrainColors[tile.kind]}
          stroke={goal === cell ? color.lime : color.muted}
          strokeWidth={goal === cell ? 2.2 : 0.6}
          data-pickable={pickable ? true : undefined}
          onClick={pickable ? () => onPick(cell) : undefined} />
        {tile.kind === 'water' && <path pointerEvents="none" d={'M' + (x - 3) + ' ' + (y - 3) + 'l6 6m0 -6l-6 6'}
          stroke={color.blue} strokeWidth="1.3" />}
        {tile.kind === 'reed' && <circle cx={x} cy={y} r={tile.stock ? 2.1 : 0.9} fill="var(--plot)" />}
        {tile.kind === 'depot' && <rect x={x - 3} y={y - 3} width="6" height="6" fill="var(--plot)" />}
        {visitedIds.has(cell) && <circle cx={x + 6} cy={y - 2} r="1.4" fill={color.blue} />}
      </g>;
    })}
    {path.length > 1 && <polyline points={path.map(cell => centre(cell).join(',')).join(' ')}
      fill="none" stroke={color.lime} strokeWidth="2.2" strokeLinejoin="round" />}
    {agents.map(agent => {
      const [x, y] = centre(agent.cell);
      return <g key={agent.id} transform={'translate(' + (x + (agent.id - 1) * 6) + ' ' + (y + 6) + ')'}>
        <circle r="3.25" fill="var(--plot)" stroke={color.lime} strokeWidth="1.1" />
        <text y="1.8" textAnchor="middle" style={{ fontSize: '4.8px', fontWeight: 700 }}>{agent.id}</text>
      </g>;
    })}
  </svg>;
}
