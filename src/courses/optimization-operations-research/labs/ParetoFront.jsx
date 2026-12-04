import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { designs, paretoFront, selectDesigns } from './pareto-model.js';

const domain = [0, 9];
const ticks = [0, 2, 4, 6, 8];
const front = new Set(paretoFront(designs).map(design => design.id));

export default function ParetoFront() {
  const [rule, setRule] = useState('weight');
  const [costWeight, setCostWeight] = useState(0.5);
  const [emissionsCap, setEmissionsCap] = useState(6);
  const { score, selected } = selectDesigns({ rule, costWeight, emissionsCap });

  return <div className="extra-lab">
    <div className="lab-controls">
      <label className="lab-control extra-control">
        <span>Selection rule</span>
        <select value={rule} onChange={event => setRule(event.target.value)}>
          <option value="weight">Weighted sum</option>
          <option value="cap">Emissions cap</option>
        </select>
      </label>
      {rule === 'weight'
        ? <Slider name="Cost weight" min={0} max={1} step={0.05} value={costWeight} onChange={setCostWeight} />
        : <Slider name="Emissions cap" min={0} max={9} step={0.5} value={emissionsCap} onChange={setEmissionsCap} />}
    </div>
    <Axes square label="Infrastructure designs by normalised cost and emissions, minimised"
      xLabel="Cost score" yLabel="Emissions score"
      xDomain={domain} yDomain={domain} xTicks={ticks} yTicks={ticks}>
      {(x, y) => <>
        {rule === 'cap' && <line x1={x(0)} x2={x(9)} y1={y(emissionsCap)} y2={y(emissionsCap)}
          stroke={color.amber} strokeWidth="2" strokeDasharray="5 4" />}
        {designs.map(design => {
          const { id, cost, emissions } = design;
          const a = x(cost);
          const b = y(emissions);
          return <g key={id}>
            <title>{`${id}, cost ${cost}, emissions ${emissions}`}</title>
            {selected.includes(design) && <circle cx={a} cy={b} r="10" fill="none" stroke="var(--text)" strokeWidth="1.5" />}
            {front.has(id)
              ? <circle cx={a} cy={b} r="5" fill={color.lime} />
              : <path d={`M${a - 4} ${b - 4}l8 8m-8 0l8 -8`} stroke={color.blue} strokeWidth="2" />}
            <text x={a + 12} y={b + 4} style={{ fill: 'var(--text)' }}>{id}</text>
          </g>;
        })}
      </>}
    </Axes>
    <Legend items={[
      ['Efficient designs (circle)', color.lime],
      ['Dominated designs (cross)', color.blue],
      ['Selected (outer ring)', 'var(--text)'],
      ...(rule === 'cap' ? [['Emissions cap (dashed)', color.amber]] : []),
    ]} />
    <Metrics items={[
      ['Efficient options', [...front].join(', ')],
      ['Selected options', selected.map(design => design.id).join(', ') || 'None meet the cap'],
      ['Selection score', score === null ? '—' : score.toFixed(2)],
    ]} />
  </div>;
}
