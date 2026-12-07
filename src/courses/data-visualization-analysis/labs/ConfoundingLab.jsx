import React, { useState } from 'react';
import { Axes, color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Choice } from './Controls.jsx';
import { observedOpenRidgeShare, observedShadeRidgeShare, shadeContrast } from './models.js';

const signed = value => (value > 0 ? '+' : '') + value.toFixed(1) + ' K';

export default function ConfoundingLab() {
  const [view, setView] = useState('pooled');
  const [openRidgePercent, setOpenRidgePercent] = useState(100 * observedOpenRidgeShare);
  const groups = shadeContrast(openRidgePercent / 100);
  const rows = view === 'pooled' ? [['Pooled', groups.pooled]] : [['Valley', groups.valley], ['Ridge', groups.ridge]];

  return <div className="extra-lab">
    <div className="visualization-controls">
      <Choice label="Comparison" value={view} options={[[ 'pooled', 'Pooled'], ['terrain', 'By terrain']]} onChange={setView} />
      {view === 'pooled' && <Slider name="Open group’s Ridge share" value={openRidgePercent} min={0} max={100} step={5}
        format={value => value + '%'} onChange={setOpenRidgePercent} />}
    </div>
    <div aria-live="polite"><Metrics items={[
      ...rows.flatMap(([name, { open, shade, delta }]) => [
        [name + ' open / shade', open.toFixed(1) + ' / ' + shade.toFixed(1) + ' °C'],
        [name + ' shade minus open', signed(delta)],
      ]),
      ['Shaded group’s Ridge share', 100 * observedShadeRidgeShare + '%'],
    ]} /></div>
    <Axes responsive label="Open circles and shaded diamonds compare mean temperature on a common scale"
      xLabel="Mean temperature (°C)" xDomain={[14, 30]} xTicks={[14, 18, 22, 26, 30]}
      yLabel="" yDomain={[0.5, rows.length + 0.65]} yTicks={[]}>
      {(x, y) => rows.map(([name, { open, shade }], index) => {
        const height = y(rows.length - index);
        const centre = x(shade);
        return <g key={name}>
          <text x={x(14) - 5} y={height + 4} textAnchor="end">{name}</text>
          <line x1={x(open)} x2={centre} y1={height} y2={height} stroke={color.muted} strokeWidth="2" />
          <circle cx={x(open)} cy={height} r="7" fill="var(--plot)" stroke={color.teal} strokeWidth="2.5" />
          <path d={`M${centre} ${height - 5}l5 5-5 5-5-5Z`} fill={color.amber} />
        </g>;
      })}
    </Axes>
    <p className="lab-caption">Open station means are circles and shaded station means are diamonds. The four within-terrain means stay fixed. Reweighting the Open group can change the pooled contrast without changing any within-terrain contrast.</p>
  </div>;
}
