import React, { useState } from 'react';
import { Axes, color, Metrics } from '../../../components/lab/PlotKit.jsx';
import { observations } from '../study/cedar-basin.js';
import { Choice } from './Controls.jsx';
import { barLengths, comparisonBars } from './models.js';

const valleyReadings = observations.filter(row => row.station === 'V1');
const views = [['bars', 'Compare categories'], ['line', 'Follow time'], ['scatter', 'Compare paired variables']];

export default function ChartLab() {
  const [view, setView] = useState('bars');
  const [baseline, setBaseline] = useState('0');
  const baselineC = Number(baseline);
  const { lengths, ratio } = barLengths(baselineC);
  const xTicks = view === 'line' ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4];

  return <div className="extra-lab">
    <div className="visualization-controls">
      <Choice label="Chart task" value={view} options={views} onChange={setView} />
      {view === 'bars' && <Choice label="Bar baseline" value={baseline}
        options={[[ '0', '0 °C'], ['18', '18 °C']]} onChange={setBaseline} />}
    </div>
    {view === 'bars' ? <>
      <Axes responsive label={`Valley 20 and Ridge 22 degrees Celsius, bars starting at ${baseline} degrees Celsius`}
        xLabel="Terrain group" yLabel="Temperature (°C)" xDomain={[0.5, 2.5]} xTicks={[]}
        yDomain={[baselineC, 24]} yTicks={baselineC === 0 ? [0, 6, 12, 18, 24] : [18, 20, 22, 24]}>
        {(x, y, _top, bottom) => comparisonBars.map(({ label, value }, index) => {
          const centre = index + 1;
          const width = x(centre + 0.23) - x(centre - 0.23);
          return <g key={label}>
            <rect x={x(centre - 0.23)} width={width} y={y(value)} height={bottom - y(value)} fill={color.teal} />
            <text x={x(centre)} y={y(value) - 5} textAnchor="middle">{value}</text>
            <text x={x(centre)} y={bottom + 18} textAnchor="middle">{label}</text>
          </g>;
        })}
      </Axes>
      <div aria-live="polite"><Metrics items={[
        ['Valley / Ridge values', '20 / 22 °C'],
        ['Valley / Ridge drawn spans', lengths.join(' / ') + ' K'],
        ['Temperature difference', '2 K'],
        ['Ratio of drawn spans', ratio.toFixed(2) + '×'],
      ]} /></div>
    </> : <>
      <Axes responsive label={view === 'line' ? 'Valley station temperature by elapsed hour' : 'Paired wind and temperature readings at Valley station'}
        xLabel={view === 'line' ? 'Elapsed hour' : 'Wind speed (m/s)'} xDomain={view === 'line' ? [0.5, 6.5] : [0, 4]}
        xTicks={xTicks} yLabel="Temperature (°C)" yDomain={[17, 22]} yTicks={[17, 18, 19, 20, 21, 22]}>
        {(x, y) => <>
          {view === 'line' && <polyline points={valleyReadings.map(row => `${x(row.hour)},${y(row.temperatureC)}`).join(' ')}
            fill="none" stroke={color.teal} strokeWidth="2.5" />}
          {valleyReadings.map(row => <circle key={row.id} cx={x(view === 'line' ? row.hour : row.windMs)}
            cy={y(row.temperatureC)} r="5" fill={color.teal} opacity={view === 'scatter' ? 0.62 : 1} />)}
        </>}
      </Axes>
      <details className="visualization-details">
        <summary>Read the six plotted observations</summary>
        <ul>{valleyReadings.map(row => <li key={row.id}>Hour {row.hour}, {row.windMs} m/s, {row.temperatureC} °C</li>)}</ul>
      </details>
    </>}
    <p className="lab-caption">The bars use illustrative category values. Their length ratio depends on the display baseline, while the temperature difference stays 2 K. The line and scatter share six synthetic readings from Valley station V1. Coincident observations can overlap in the scatter.</p>
  </div>;
}
