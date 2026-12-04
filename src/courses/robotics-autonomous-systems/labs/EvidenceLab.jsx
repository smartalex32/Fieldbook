import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { gateBelief, rayOccupancy } from './evidence.js';

const cellCount = 8;
const percentages = [0, 25, 50, 75, 100];
const percent = probability => `${(100 * probability).toFixed(1)}%`;

function GatePlot({ belief }) {
  return <>
    <Axes compactOnMobile label={`Gate A posterior ${percent(belief[0])}; gate B posterior ${percent(belief[1])}.`}
      xLabel="pose hypothesis (1 = A, 2 = B)" yLabel="Posterior (%)" xTicks={[1, 2]} yTicks={percentages}
      xDomain={[0.4, 2.6]} yDomain={[0, 100]}>
      {(x, y) => <>
        <line x1={x(0.4)} x2={x(2.6)} y1={y(50)} y2={y(50)} stroke={color.muted} strokeDasharray="4 4" />
        {belief.map((value, index) => <rect key={index} x={x(index + 0.8)} y={y(value * 100)}
          width={x(0.4) - x(0)} height={y(0) - y(value * 100)} fill={index === 0 ? color.lime : color.teal} />)}
      </>}
    </Axes>
    <Metrics items={[[ 'Gate A', percent(belief[0]) ], [ 'Gate B', percent(belief[1]) ], [ 'Prior at either gate', '50%' ]]} />
  </>;
}

function OccupancyPlot({ cells }) {
  const values = cells.map(({ probability, observed }) => observed ? percent(probability) : 'unknown');
  return <>
    <Axes compactOnMobile label={`Occupancy probabilities along the beam in cells 1 to 8: ${values.join(', ')}.`}
      xLabel="Cell along beam" yLabel="Occupancy (%)" xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={percentages}
      xDomain={[0.4, cellCount + 0.6]} yDomain={[0, 100]}>
      {(x, y) => <>
        <line x1={x(0.4)} x2={x(cellCount + 0.6)} y1={y(50)} y2={y(50)} stroke={color.muted} strokeDasharray="4 4" />
        {cells.map(({ probability, observed }, index) => {
          const barY = y(probability * 100);
          const tone = probability > 0.5 ? color.amber : color.teal;
          return observed
            ? <rect key={index} x={x(index + 0.7)} y={barY} width={x(0.6) - x(0)} height={y(0) - barY} fill={tone} />
            : <circle key={index} cx={x(index + 1)} cy={barY} r="5" fill="var(--plot)" stroke={color.muted} strokeWidth="2" />;
        })}
      </>}
    </Axes>
    <Legend items={[[ 'Free evidence', color.teal ], [ 'Hit evidence', color.amber ], [ 'Unknown (open circles)', color.muted ]]} />
    <Metrics items={[[ 'Cells with evidence', `${cells.filter(cell => cell.observed).length} of ${cellCount}` ], [ 'Cell 5', values[4] ], [ 'Cell 8', values[7] ]]} />
  </>;
}

export default function EvidenceLab({ mode }) {
  const [count, setCount] = useState(1);
  const [reliability, setReliability] = useState(80);
  const [gate, setGate] = useState(0);
  const [hit, setHit] = useState(5);
  const occupancy = mode === 'occupancy';

  return <>
    <div className="extra-controls">
      <Slider name="Observation count" value={count} min={0} max={6} onChange={setCount} />
      {occupancy ? <label className="lab-control extra-control">
        <span>Range outcome</span>
        <select value={hit} onChange={event => setHit(Number(event.target.value))}>
          <option value={5}>Return in cell 5</option>
          <option value={3}>Return in cell 3</option>
          <option value={0}>No return</option>
        </select>
      </label> : <>
        <Slider name="Cue reliability (%)" value={reliability} min={50} max={95} step={5} onChange={setReliability} format={value => `${value}%`} />
        <label className="lab-control extra-control">
          <span>Cues favour</span>
          <select value={gate} onChange={event => setGate(Number(event.target.value))}>
            <option value={0}>Gate A</option>
            <option value={1}>Gate B</option>
          </select>
        </label>
      </>}
    </div>
    {occupancy ? <OccupancyPlot cells={rayOccupancy(cellCount, hit === 0 ? null : hit - 1, count)} />
      : <GatePlot belief={gateBelief(reliability / 100, count, gate)} />}
    <p className="lab-caption">{occupancy
      ? 'The beam is aligned to cell centres at a known pose. A hit adds log odds of ln(3), a clear cell subtracts ln(3), and unseen cells keep their prior. No return means a valid reading with a clear beam to maximum range.'
      : 'Two fixed poses start equally likely. Each independent cue has the same likelihood ratio. One cue at 80% assigns likelihood 0.8 to its favoured gate and 0.2 to the other.'}</p>
  </>;
}
