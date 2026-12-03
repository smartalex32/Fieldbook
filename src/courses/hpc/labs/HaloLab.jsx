import React, { useState } from 'react';
import { Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Select } from './Controls.jsx';
import { haloBudget } from './models.js';
import './hpc-labs.css';

const number = value => value.toLocaleString('en-GB');
const sides = [['256', '256'], ['512', '512'], ['1024', '1,024'], ['2048', '2,048']];
const rankCounts = [['4', '4'], ['16', '16'], ['64', '64']];

export default function HaloLab() {
  const [side, setSide] = useState('1024');
  const [ranks, setRanks] = useState('16');
  const [layout, setLayout] = useState('slab');
  const [width, setWidth] = useState(1);
  const [boundary, setBoundary] = useState('fixed');
  const periodic = boundary === 'periodic';
  const slab = haloBudget(Number(side), Number(ranks), 'slab', width, periodic);
  const block = haloBudget(Number(side), Number(ranks), 'block', width, periodic);
  const { columns, rows, messages, elements, bytes, updatesPerValue } = layout === 'slab' ? slab : block;
  const pair = [['Slabs', slab, color.lime], ['Blocks', block, color.teal]];
  const haloOffset = 0.35 + 0.25 * width;

  return <div className="hpc-lab">
    <p>Equal blocks with binary64 values. Count sends in both directions across faces only. Corner and local periodic copies are outside the model. Halo bands are exaggerated.</p>
    <div className="lab-controls">
      <Select name="Grid side (cells)" value={side} onChange={setSide} options={sides} />
      <Select name="MPI ranks" value={ranks} onChange={setRanks} options={rankCounts} />
      <Select name="Decomposition" value={layout} onChange={setLayout}
        options={[[ 'slab', 'Slabs' ], [ 'block', 'Square blocks' ]]} />
      <Select name="Exterior boundary" value={boundary} onChange={setBoundary}
        options={[[ 'fixed', 'Fixed' ], [ 'periodic', 'Periodic' ]]} />
    </div>
    <Slider name="Halo width (cells)" value={width} min={1} max={4} onChange={setWidth} />
    <figure className="hpc-halo-grid">
      <svg viewBox="0 0 256 256" role="img"
        aria-label={columns + ' by ' + rows + ' rank grid. Dashed paired lines show face halos.'}>
        <rect x="1" y="1" width="254" height="254" fill="var(--plot)" stroke="var(--muted)" />
        {Array.from({ length: columns - 1 }, (_, i) => {
          const x = (i + 1) * 256 / columns;
          return <path key={i} d={'M' + (x - haloOffset) + ' 0V256 M' + (x + haloOffset) + ' 0V256'}
            stroke={color.lime} strokeDasharray="4 2" />;
        })}
        {Array.from({ length: rows - 1 }, (_, i) => {
          const y = (i + 1) * 256 / rows;
          return <path key={i} d={'M0 ' + (y - haloOffset) + 'H256 M0 ' + (y + haloOffset) + 'H256'}
            stroke={color.lime} strokeDasharray="4 2" />;
        })}
        {periodic && columns > 1 && <path d="M2 2V254 M254 2V254" stroke={color.teal} strokeWidth="3" />}
        {periodic && rows > 1 && <path d="M2 2H254 M2 254H254" stroke={color.teal} strokeWidth="3" />}
      </svg>
      <figcaption>{columns} × {rows} ranks · {Number(side) / columns} × {Number(side) / rows} owned cells per rank</figcaption>
    </figure>
    <Legend items={[[ 'Dashed · internal exchange', color.lime ],
      ...(periodic ? [[ 'Solid outer edges · periodic exchange', color.teal ]] : [])]} />
    <Metrics items={[
      ['Values sent per exchange', number(elements)], ['Payload sent', number(bytes) + ' B'],
      ['Directed messages', number(messages)], ['Cell updates per sent value', updatesPerValue.toFixed(2)],
    ]} />
    <div role="group" aria-label="Cell updates per sent value by layout">
      {pair.map(([label, budget, tone]) => <div key={label} className="hpc-bar-row">
        <span>{label} · {number(budget.bytes)} B · {budget.updatesPerValue.toFixed(2)} updates per sent value</span>
        <div className="hpc-bar" aria-hidden="true"
          style={{ width: (100 * budget.updatesPerValue / block.updatesPerValue) + '%', background: tone }} />
      </div>)}
    </div>
  </div>;
}
