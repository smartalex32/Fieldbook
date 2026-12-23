import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { axisLine, Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { count, DataDisclosure, DataTable, decimal, PaddedDrawing } from './LabControls.jsx';
import { operatingPoints, powerParameters, taskEnergy } from './performance.js';

const workCycles = 4e9;
const maxWatts = 26;
const maxJoules = 40;

/** Power against time for the chosen point, the other points as outlines, and the four energies below. */
function PowerDrawing({ results, selected, best, sentence }) {
  return <PaddedDrawing height={394} maxWidth={620} label={sentence}>
    {width => {
      const x = seconds => 34 + seconds * (width - 48) / 4;
      const y = watts => 206 - watts * 180 / maxWatts;
      const energyTop = 282;
      const energyX = joules => 58 + joules * (width - 112) / maxJoules;
      return <>
        <Note x={0} y={14} anchor="start">Power in watts</Note>
        {[0, 5, 10, 15, 20, 25].map(watts => <g key={watts}><line x1={x(0)} x2={x(4)} y1={y(watts)} y2={y(watts)} stroke={c.grid} /><Note x={27} y={y(watts) + 4} anchor="end" mono tone={c.muted}>{watts}</Note></g>)}
        {results.map(row => row !== selected && <rect key={row.ghz} x={x(0)} y={y(row.power)} width={x(row.seconds) - x(0)} height={y(0) - y(row.power)} fill="none" stroke={tone.idle} strokeWidth="1.5" strokeDasharray="4 3" />)}
        <rect x={x(0)} y={y(selected.power)} width={x(selected.seconds) - x(0)} height={y(selected.power - selected.dynamic) - y(selected.power)} fill={tone.value} fillOpacity=".4" stroke={tone.value} strokeWidth="2" />
        <rect x={x(0)} y={y(selected.power - selected.dynamic)} width={x(selected.seconds) - x(0)} height={y(0) - y(selected.power - selected.dynamic)} fill={tone.wait} fillOpacity=".5" stroke={tone.wait} strokeWidth="1.5" />
        {axisLine({ x, y: 206, from: 0, to: 4, ticks: [0, 1, 2, 3, 4], unit: 'seconds' })}
        <Note x={0} y={energyTop - 10} anchor="start">Energy: the area of each block</Note>
        {results.map((row, i) => { const top = energyTop + i * 28; const now = row === selected; return <g key={row.ghz}>
          <Label x={0} y={top + 16} anchor="start" size={13} weight={now ? 750 : 550}>{`${row.ghz} GHz`}</Label>
          <rect x={energyX(0)} y={top} width={energyX(row.energy) - energyX(0)} height="22" rx="2" fill={row === best ? tone.good : tone.idle} fillOpacity={row === best ? 0.4 : 0.15} stroke={now ? c.ink : row === best ? tone.good : tone.idle} strokeWidth={now ? 2.4 : 1.4} />
          <Note x={energyX(row.energy) + 6} y={top + 16} anchor="start" mono>{`${decimal(row.energy, 1)} J`}</Note>
        </g>; })}
      </>;
    }}
  </PaddedDrawing>;
}

export default function PowerLab() {
  const [point, setPoint] = useState(1);
  const [staticWatts, setStaticWatts] = useState(2);
  const results = operatingPoints.map(operatingPoint => ({ ...operatingPoint, ...taskEnergy(workCycles, operatingPoint, { ...powerParameters, staticWatts }) }));
  const selected = results[point - 1];
  const best = results.reduce((lowest, row) => row.energy < lowest.energy ? row : lowest);
  const sentence = `At ${selected.ghz} GHz the task takes ${decimal(selected.seconds)} s at ${decimal(selected.power, 1)} W and uses ${decimal(selected.energy, 1)} J. ${best === selected ? 'No other point uses less.' : `The ${best.ghz} GHz point uses the least.`}`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${decimal(selected.power)} W × ${decimal(selected.seconds)} s = ${decimal(selected.energy)} J`} status={best === selected ? 'Least energy' : `${selected.ghz} GHz`} tone={best === selected ? 'success' : 'primary'}><PowerDrawing {...{ results, selected, best, sentence }} /></PlotStage>
    <p role="status">{sentence}</p>
    <Legend items={[['Dynamic power', tone.value], ...(staticWatts ? [['Static power', tone.wait]] : []), ['Least energy', tone.good]]} />
    <div className="arch-controls">
      <Slider name="Operating point" min={1} max={4} value={point} onChange={setPoint} format={n => `${operatingPoints[n - 1].ghz} GHz at ${operatingPoints[n - 1].volts} V`} />
      <Slider name="Static power" min={0} max={8} value={staticWatts} onChange={setStaticWatts} format={count('W')} />
    </div>
    <Metrics items={[['Dynamic power', decimal(selected.dynamic) + ' W'], ['Total power', decimal(selected.power) + ' W'], ['Task time', decimal(selected.seconds) + ' s'], ['Task energy', decimal(selected.energy) + ' J']]} />
    <DataDisclosure summary="See the numbers for all four points">
      <DataTable label="Operating points for a four-billion-cycle task" headers={['Frequency (GHz)', 'Voltage (V)', 'Time (s)', 'Dynamic (W)', 'Total (W)', 'Energy (J)']}
        rows={results.map(row => [row.ghz, row.volts, decimal(row.seconds), decimal(row.dynamic), decimal(row.power), decimal(row.energy)])} />
    </DataDisclosure>
  </LabInstrument>;
}
