import React, { useState } from 'react';
import { c, ControlGroup, days, DayAxis, Drawing, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Slider, tone, within } from './LabParts.jsx';
import { pertEstimate } from './estimate-model.js';

const LAST = 12;

export default function EstimateLab() {
  const [points, setPoints] = useState([2, 3, 4]);
  const [optimistic, mostLikely, pessimistic] = points;
  const { expected, spread } = pertEstimate(optimistic, mostLikely, pessimistic);
  // A value pushed past its neighbour takes the neighbour along, so the order always holds.
  const move = index => value => setPoints(points.map((point, k) => k < index ? Math.min(point, value) : k > index ? Math.max(point, value) : value));
  const loads = [[optimistic, 1, tone.good, 'O'], [mostLikely, 4, tone.fixture, 'M'], [pessimistic, 1, tone.late, 'P']];

  return <Lab caption="Each block is one of the six shares, placed at its number of days. The wedge marks the mean, where the beam balances. The band reaches one spread to each side. It is a rule of thumb and gives no chance of finishing on time.">
    <PlotStage formula="Six shares on one beam" status={`balances at ${Number(expected.toFixed(2))} days`}><Drawing height={258} maxWidth={620} label={`Optimistic ${optimistic}, most likely ${mostLikely} and pessimistic ${pessimistic} days. The mean is ${expected.toFixed(2)} and the spread ${spread.toFixed(2)} days.`}>{width => { const x = d => 22 + d * (width - 44) / (LAST + 1); const w = Math.min(26, (width - 44) / 13 - 2); const piles = {}; return <>
      <rect x={x(expected - spread)} y="146" width={Math.max(2, x(expected + spread) - x(expected - spread))} height="20" fill={tone.trial} fillOpacity=".2" />
      {loads.flatMap(([d, n, color, letter]) => Array.from({ length: n }, (_, k) => { const level = piles[d] = (piles[d] ?? 0) + 1; return <g key={letter + k}><rect x={x(d) - w / 2} y={146 - level * 21} width={w} height="19" rx="3" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.7" /><Label x={x(d)} y={146 - level * 21 + 14} size={13} halo="none">{letter}</Label></g>; }))}
      <path d={`M${x(0)} 148H${x(LAST + 1)}`} stroke={tone.start} strokeWidth="5" /><path d={`M${x(expected)} 151l-16 30h32Z`} fill={tone.trial} fillOpacity=".5" stroke={tone.trial} strokeWidth="2" />
      <DayAxis x={x} y={200} days={[0, 2, 4, 6, 8, 10, 12]} title="Working days for the fixture" at={width / 2} /></>; }}</Drawing><Key><Legend items={[['O: it fits first time', tone.good], ['M: as usual', tone.fixture], ['P: again and again', tone.late], ['mean and spread', tone.trial]]} /></Key></PlotStage>
    <ControlGroup title="Three estimates of the same job"><Slider name="Optimistic duration" value={optimistic} min={1} max={LAST} onChange={move(0)} format={days} /><Slider name="Most likely duration" value={mostLikely} min={1} max={LAST} onChange={move(1)} format={days} /><Slider name="Pessimistic duration" value={pessimistic} min={1} max={LAST} onChange={move(2)} format={days} /></ControlGroup>
    <Metrics items={[['Selected mean', days(expected)], ['Selected spread', days(spread)], ['With 2, 3 and 4 days', '3 working days, spread 0.333']]} />
  </Lab>;
}
