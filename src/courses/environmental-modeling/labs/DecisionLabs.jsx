import React, { useState } from 'react';
import { Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import LinePlot, { number, volume } from './LinePlot.jsx';
import { compareStormUncertainty, corridorEdges, leastCostRoute, patches } from './spatial-models.js';

export function ConnectivityLab() {
  const [roadCost, setRoadCost] = useState(4);
  const [restored, setRestored] = useState(false);
  const edges = corridorEdges(roadCost, restored);
  const route = leastCostRoute(patches.length, edges, 0, 4);
  const chosen = new Set(route.path.slice(1).map((node, index) => [route.path[index], node].sort((a, b) => a - b).join('-')));
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Road crossing cost" value={roadCost} min={1} max={12} onChange={setRoadCost} format={v => v + ' resistance units'} />
      <label className="lab-toggle">
        <input type="checkbox" checked={restored} onChange={event => setRestored(event.target.checked)} />
        Restore connector
      </label>
    </div>
    <Legend items={[['Selected route (solid)', color.teal], ['Other links (dashed)', color.muted]]} />
    <figure className="extra-plot" style={{ margin: 0 }}>
      <svg viewBox="0 0 460 190" role="img" aria-label="Schematic cost network from West pool to East pool. The selected route and cost are listed below."
        style={{ display: 'block', width: '100%', height: 'auto' }}>
        {edges.map(([from, to, cost]) => {
          const a = patches[from], b = patches[to];
          const key = [from, to].sort((left, right) => left - right).join('-');
          const active = chosen.has(key);
          const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
          return <g key={key}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={active ? color.teal : color.muted}
              strokeWidth={active ? 5 : 2} strokeDasharray={active ? undefined : '6 5'} />
            <circle cx={x} cy={y} r="12" fill="var(--plot)" stroke="var(--line)" />
            <text x={x} y={y + 4} textAnchor="middle" style={{ fill: 'var(--text)', fontSize: 14 }}>{cost}</text>
          </g>;
        })}
        {patches.map(({ name, x, y, textY }) => <g key={name}>
          <circle cx={x} cy={y} r="7" fill="var(--plot)" stroke="var(--text)" strokeWidth="2" />
          <text x={x} y={textY} textAnchor="middle" style={{ fill: 'var(--text)', fontSize: 14 }}>{name}</text>
        </g>)}
      </svg>
    </figure>
    <div aria-live="polite">
      <Metrics items={[
        ['Selected route', route.path.map(index => patches[index].name).join(' → ') || 'No connecting path'],
        ['Total resistance', route.cost === null ? 'No route' : route.cost + ' units'],
      ]} />
    </div>
  </div>;
}

function cumulativePoints(sortedVolumes) {
  const steps = sortedVolumes.flatMap((size, index) => [
    [size / 1_000, index / sortedVolumes.length * 100],
    [size / 1_000, (index + 1) / sortedVolumes.length * 100],
  ]);
  return [[0, 0], ...steps, [160, 100]];
}

export function UncertaintyLab() {
  const [meanRainMm, setRain] = useState(40);
  const [spreadMm, setSpread] = useState(10);
  const [thresholdM3, setThreshold] = useState(60_000);
  const { trials, baseline, restored } = compareStormUncertainty({ meanRainMm, spreadMm, thresholdM3 });
  const exceedances = result => `${result.exceedances} / ${trials} · ${number(100 * result.exceedances / trials, 1)}%`;
  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Central event rainfall" value={meanRainMm} min={15} max={60} onChange={setRain} format={v => v + ' mm'} />
      <Slider name="Rainfall half-range" value={spreadMm} min={0} max={20} onChange={setSpread} format={v => v + ' mm'} />
      <Slider name="Event runoff threshold" value={thresholdM3} min={10_000} max={90_000} step={1_000} onChange={setThreshold} format={volume} />
    </div>
    <LinePlot label="Cumulative trial shares by event runoff volume. The vertical marker shows the selected threshold."
      xLabel="Event runoff (thousand m³)" yLabel="Trials at or below (%)"
      xTicks={[0, 40, 80, 120, 160]} yTicks={[0, 25, 50, 75, 100]}
      marker={{ value: thresholdM3 / 1_000, tone: color.warning }}
      series={[
        { name: 'Baseline (dashed)', tone: color.lime, dash: '5 5', data: cumulativePoints(baseline.sortedVolumes) },
        { name: 'With added retention', tone: color.teal, data: cumulativePoints(restored.sortedVolumes) },
      ]} />
    <div aria-live="polite">
      <Metrics items={[
        ['Baseline above threshold', exceedances(baseline)],
        ['With added retention above threshold', exceedances(restored)],
        ['Baseline median and 5th–95th percentiles', volume(baseline.medianM3) + ' · ' + volume(baseline.lowerM3) + '–' + volume(baseline.upperM3)],
        ['With retention median and 5th–95th percentiles', volume(restored.medianM3) + ' · ' + volume(restored.lowerM3) + '–' + volume(restored.upperM3)],
      ]} />
    </div>
  </div>;
}
