import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { count, DataDisclosure, DataTable, decimal, PaddedDrawing } from './LabControls.jsx';
import { fastestWithin, junctionTemperature, operatingPoints, sustainablePower, taskEnergy } from './performance.js';

const limit = 85;
const top = 130;

/** Temperature of the chip at each operating point, above a heat sink whose fins grow as its resistance falls. */
function ThermalDrawing({ results, ambient, resistance, sentence }) {
  return <PaddedDrawing height={390} maxWidth={620} label={sentence}>
    {width => {
      const left = 34;
      const y = value => 232 - Math.min(value, top + 8) * 1.52;
      const column = (width - left) / 4;
      const middle = (left + width) / 2;
      const fin = 8 + 52 / resistance;
      return <>
        <Note x={0} y={14} anchor="start">Chip temperature in °C</Note>
        {[0, 25, 50, 75, 100, 125].map(value => <g key={value}><line x1={left} x2={width} y1={y(value)} y2={y(value)} stroke={c.grid} /><Note x={left - 6} y={y(value) + 4} anchor="end" mono tone={c.muted}>{value}</Note></g>)}
        {results.map((row, i) => {
          const x = left + i * column + column * 0.14;
          const w = column * 0.72;
          const fill = row.fits ? tone.good : tone.bad;
          return <g key={row.ghz}>
            <rect x={x} y={y(ambient)} width={w} height={y(0) - y(ambient)} fill={tone.idle} fillOpacity=".15" stroke={tone.idle} />
            <rect x={x} y={y(row.temperature)} width={w} height={y(ambient) - y(row.temperature)} fill={fill} fillOpacity=".35" stroke={fill} strokeWidth="2" />
            {row.temperature > top && <path d={`M${x - 3} ${y(118)}l${w / 4 + 1.5} -6 ${w / 4 + 1.5} 6 ${w / 4 + 1.5} -6 ${w / 4 + 1.5} 6`} fill="none" stroke={c.plot} strokeWidth="5" />}
            <Label x={x + w / 2} y={y(0) - 8} size={13} mono>{`${Math.round(row.temperature)}°`}</Label>
            <Note x={x + w / 2} y={y(0) + 18}>{`${row.ghz} GHz`}</Note>
            {row.fits ? <Tick x={x + w / 2} y={y(0) + 32} size={5} /> : <Cross x={x + w / 2} y={y(0) + 32} size={5} />}
          </g>;
        })}
        <line x1={left} x2={width} y1={y(limit)} y2={y(limit)} stroke={tone.bad} strokeWidth="2.4" strokeDasharray="7 4" /><Note x={left + 4} y={y(limit) - 7} anchor="start" tone={tone.bad}>{`limit ${limit} °C`}</Note>
        <rect x={middle - 32} y="284" width="64" height="16" rx="2" fill={tone.logic} fillOpacity=".3" stroke={tone.logic} strokeWidth="1.8" /><Note x={middle - 42} y={297} anchor="end">chip</Note>
        <rect x={middle - 60} y="302" width="120" height="9" fill={tone.idle} fillOpacity=".3" stroke={tone.idle} strokeWidth="1.5" />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={middle - 59 + i * 12.4} y="311" width="6" height={fin} fill={tone.idle} fillOpacity=".3" stroke={tone.idle} strokeWidth="1.5" />)}
        <Note x={middle - 66} y={316} anchor="end">heat sink</Note><Note x={middle} y={384} tone={c.muted}>{`air at ${ambient} °C`}</Note>
      </>;
    }}
  </PaddedDrawing>;
}

export default function ThermalLab() {
  const [resistance, setResistance] = useState(5);
  const [ambient, setAmbient] = useState(25);
  const cap = sustainablePower(ambient, limit, resistance);
  const fastest = fastestWithin(cap);
  const results = operatingPoints.map(point => {
    const { power } = taskEnergy(1, point);
    const temperature = junctionTemperature(ambient, power, resistance);
    return { ...point, power, temperature, fits: temperature <= limit };
  });
  const sentence = fastest ? `This cooling can carry away ${decimal(cap, 1)} W. The fastest point that stays below the limit is ${fastest.ghz} GHz.` : `This cooling can carry away ${decimal(cap, 1)} W. Even the slowest point needs more, so no point fits.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`(${limit} − ${ambient}) ÷ ${resistance} = ${decimal(cap)} W`} status={fastest ? `${fastest.ghz} GHz fits` : 'No operating point fits'} tone={fastest ? 'success' : 'signal'}><ThermalDrawing {...{ results, ambient, resistance, sentence }} /></PlotStage>
    <p role="status">{sentence}</p>
    <div className="arch-controls">
      <Slider name="Thermal resistance" min={1} max={10} step={0.5} value={resistance} onChange={setResistance} format={count('K/W')} />
      <Slider name="Ambient temperature" min={10} max={85} step={5} value={ambient} onChange={setAmbient} format={count('°C')} />
    </div>
    <Metrics items={[['Sustainable power', decimal(cap) + ' W'], ['Fastest sustainable point', fastest ? fastest.ghz + ' GHz' : 'No operating point fits']]} />
    <DataDisclosure summary="See power and temperature at each point">
      <DataTable label="Steady-state thermal comparison" headers={['Frequency (GHz)', 'Power (W)', 'Chip temperature (°C)', 'Limit']}
        rows={results.map(row => [row.ghz, decimal(row.power), decimal(row.temperature), row.fits ? 'Fits' : 'Above limit'])} />
    </DataDisclosure>
  </LabInstrument>;
}
