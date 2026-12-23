import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Note } from '../figures/parts.jsx';
import { Kernel, Roof, RoofAxes } from '../figures/Roofline.jsx';
import { tone } from '../tones.js';
import { count, DataDisclosure, DataTable, decimal, PaddedDrawing } from './LabControls.jsx';
import { screenPlatforms } from './performance.js';

const intensities = [0.5, 1, 2, 3, 4, 6, 8, 10, 12, 16, 24, 32];
const xDomain = [-1, 5];
const floor = 4;
const dashes = { A: undefined, B: '10 5', C: '3 4' };

function PlatformDrawing({ results, intensity, target, sentence }) {
  const rowTop = 296;
  return <PaddedDrawing height={rowTop + 3 * 34} maxWidth={620} label={sentence}>
    {width => <>
      <RoofAxes box={{ left: 40, right: width - 26, top: 30, bottom: 232 }} {...{ xDomain }} yDomain={[2, 9]} xTicks={[1 / 2, 2, 8, 32]} yTicks={[16, 64, 256]}>
        {(x, y) => <>
          <line x1={x(0.5)} x2={x(32)} y1={y(target)} y2={y(target)} stroke={tone.value} strokeWidth="2.2" strokeDasharray="7 4" /><Note x={x(0.5) + 5} y={y(target) - 7} anchor="start" tone={tone.value}>{`needed ${decimal(target)}`}</Note>
          <line x1={x(intensity)} x2={x(intensity)} y1={y(floor)} y2={y(320)} stroke={tone.value} strokeWidth="1.6" strokeDasharray="3 4" />
          {results.map(({ name, peak, bandwidth, ceiling, passes }) => <g key={name}><Roof {...{ x, y, xDomain, floor, peak, bandwidth }} stroke={passes ? tone.good : tone.bad} dash={dashes[name]} /><Label x={x(32) + 8} y={y(Math.min(peak, 32 * bandwidth)) + 5} anchor="start" weight={700}>{name}</Label><Kernel x={x(intensity)} y={y(ceiling)} size={6} /></g>)}
        </>}
      </RoofAxes>
      {results.map(({ name, ceiling, passes }, i) => { const y = rowTop + i * 34; const scale = value => 22 + value * (width - 84) / 300; const fill = passes ? tone.good : tone.bad; return <g key={name}>
        <Label x={0} y={y + 18} anchor="start" weight={700}>{name}</Label><rect x={scale(0)} y={y} width={scale(ceiling) - scale(0)} height="26" rx="2" fill={fill} fillOpacity=".3" stroke={fill} strokeWidth="1.8" />
        <line x1={scale(target)} x2={scale(target)} y1={y - 4} y2={y + 30} stroke={tone.value} strokeWidth="2.2" strokeDasharray="5 3" />
        <Note x={width - 20} y={y + 18} anchor="end" mono>{decimal(ceiling, 0)}</Note>{passes ? <Tick x={width - 7} y={y + 13} size={5} /> : <Cross x={width - 7} y={y + 13} size={5} />}
      </g>; })}
    </>}
  </PaddedDrawing>;
}

export default function PlatformLab() {
  const [index, setIndex] = useState(8);
  const [needed, setNeeded] = useState(90);
  const [headroom, setHeadroom] = useState(1.5);
  const intensity = intensities[index];
  const target = needed * headroom;
  const results = screenPlatforms(intensity, target);
  const passing = results.filter(({ passes }) => passes).map(({ name }) => name);
  const verdict = passing.length ? `${passing.length > 1 ? 'Platforms' : 'Platform'} ${passing.join(' and ')} ${passing.length > 1 ? 'pass' : 'passes'}` : 'No platform passes';
  const sentence = `${verdict}. The kernel needs a ceiling of ${decimal(target)} GFLOP/s with the headroom included.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${needed} × ${decimal(headroom)} = ${decimal(target)} GFLOP/s`} status={verdict} tone={passing.length ? 'success' : 'signal'}><PlatformDrawing {...{ results, intensity, target, sentence }} /></PlotStage>
    <p role="status">{sentence}</p>
    <div className="arch-controls">
      <Slider name="Operations per byte" value={index} min={0} max={intensities.length - 1} format={value => `${intensities[value]} FLOP/B`} onChange={setIndex} />
      <Slider name="Needed rate" value={needed} min={10} max={150} step={10} format={count('GFLOP/s')} onChange={setNeeded} />
      <Slider name="Headroom" value={headroom} min={1} max={2} step={0.1} format={value => `${decimal(value, 1)} times`} onChange={setHeadroom} />
    </div>
    <Metrics items={results.map(({ name, ceiling, limit }) => [`Ceiling of ${name}`, `${decimal(ceiling, 1)} GFLOP/s, ${limit} limit`])} />
    <DataDisclosure summary="See the peak figures of each platform">
      <DataTable label="Platforms" headers={['Platform', 'Peak (GFLOP/s)', 'Memory (GB/s)', 'Memory limit (GFLOP/s)', 'Ceiling (GFLOP/s)']} rows={results.map(({ name, peak, bandwidth, ceiling }) => [name, peak, bandwidth, decimal(intensity * bandwidth), decimal(ceiling)])} />
    </DataDisclosure>
  </LabInstrument>;
}
