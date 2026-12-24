import React, { useState } from 'react';
import { placedPoles } from './plants.js';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, Ground, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverSide, samples, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const start = 0.1;
const seconds = 5;
const near = 0.005; // metres from the target that count as home

function Carriage({ now, first, second }) {
  return <Drawing height={270} maxWidth={440} label={`Carriage ${inUnit('metres')(now.position)} from its target. Poles at minus ${first} and minus ${second}.`}>
    {width => {
      const [zero, s] = [54, (width - 110) / 0.1];
      const x = zero + now.position * s;
      const p = value => width - 24 - value * (width - 48) / 6.4;
      return <>
        <line x1={zero} x2={zero} y1="30" y2="140" stroke={tone.wanted} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={zero} y={20} size={13} tone={tone.wanted}>target</Label>
        <Ground x1={8} x2={width - 8} y={132} /><RoverSide x={x} ground={132} mast={false} scale={0.9} />
        {Math.abs(now.command) > 0.004 && <Arrow x1={x} y1={76} x2={x + Math.sign(now.command) * Math.max(10, Math.abs(now.command) * (width - 110) / 3.7)} y2={76} color={tone.wanted} width={3.4} />}
        <Label x={width - 8} y={20} anchor="end" size={13}>{`offset ${inUnit('cm', 1)(now.position * 100)}`}</Label>
        <Label x={width - 8} y={40} anchor="end" size={13} tone={tone.wanted}>{`command ${inUnit('m/s²')(now.command)}`}</Label>
        <line x1="12" x2={width - 12} y1="210" y2="210" stroke={tone.world} strokeWidth="2" />
        <Label x={12} y={176} anchor="start" size={13}>Poles: farther left fades faster</Label>
        {[0, 2, 4, 6].map(v => <g key={v}><line x1={p(v)} x2={p(v)} y1="205" y2="215" stroke={tone.world} strokeWidth="1.8" /><Label x={p(v)} y={240} size={13} tone={c.muted} mono>{v ? '−' + v : '0'}</Label></g>)}
        {[first, second].map((v, i) => <path key={i} d={`M${p(v) - 8} 202l16 16M${p(v) + 8} 202l-16 16`} stroke={i ? tone.second : tone.body} strokeWidth="3.6" strokeLinecap="round" />)}
      </>;
    }}
  </Drawing>;
}

function Traces({ first, second, time }) {
  const at = t => placedPoles(first, second, start, t);
  const deepest = Math.max(1, ...samples(t => Math.abs(at(t).command), 0, seconds).map(([, v]) => v));
  const size = Math.ceil(deepest);
  return <Drawing height={270} maxWidth={440} label="Carriage offset and acceleration command over five seconds">
    {width => <>
      <FigurePlot x={48} y={32} w={width - 64} h={76} xDomain={[0, seconds]} yDomain={[-1, 10.5]} yTicks={[0, 5, 10]} yLabel="Offset (cm)">{(px, py) => <>
        <Curve points={samples(t => at(t).position * 100, 0, seconds, 120)} px={px} py={py} width={3} /><circle cx={px(time)} cy={py(at(time).position * 100)} r="6" fill={tone.body} stroke={c.plot} strokeWidth="2" /></>}</FigurePlot>
      <FigurePlot x={48} y={146} w={width - 64} h={74} xDomain={[0, seconds]} yDomain={[-size, size / 2]} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[-size, 0]} yLabel="Command (m/s²)" xLabel="Time (s)">{(px, py) => <>
        <Curve points={samples(t => at(t).command, 0, seconds, 160)} px={px} py={py} tone={tone.wanted} width={3} /><circle cx={px(time)} cy={py(at(time).command)} r="6" fill={tone.wanted} stroke={c.plot} strokeWidth="2" /></>}</FigurePlot>
    </>}
  </Drawing>;
}

export default function PolesLab() {
  const [first, setFirst] = useState(1);
  const [second, setSecond] = useState(2);
  const clock = usePlayhead({ duration: seconds, rate: 1, step: 0.25, initial: 0 });
  const now = placedPoles(first, second, start, clock.time);
  const peak = Math.max(...samples(t => Math.abs(placedPoles(first, second, start, t).command), 0, seconds, 200).map(([, v]) => v));
  const home = samples(t => Math.abs(placedPoles(first, second, start, t).position), 0, 20, 2000).findLast(([, offset]) => offset > near)[0];
  return <Lab caption="Choose where the two poles go and the lab works out the gains. The slower pole decides how long the carriage takes to come home. Fast poles need large gains, so the first push is hard.">
    <StagePair>
      <PlotStage formula="carriage and pole positions"><Carriage {...{ now, first, second }} /></PlotStage>
      <PlotStage formula="the way home"><Traces {...{ first, second }} time={clock.time} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s')(clock.time)} of 5.00 s`} />
    <Legend items={[['Carriage and pole 1', tone.body], ['Pole 2', tone.second], ['Command', tone.wanted]]} />
    <ControlGroup title="Pole positions">
      <Slider name="Pole 1" value={first} min={0.5} max={6} step={0.5} onChange={setFirst} format={value => inUnit('s⁻¹', 1)(-value)} />
      <Slider name="Pole 2" value={second} min={0.5} max={6} step={0.5} onChange={setSecond} format={value => inUnit('s⁻¹', 1)(-value)} />
    </ControlGroup>
    <Metrics items={[['Position gain kp', inUnit('s⁻²')(now.kp)], ['Speed gain kv', inUnit('s⁻¹')(now.kv)], ['Time to stay within 0.5 cm', inUnit('s', 1)(home)], ['Largest command', inUnit('m/s²')(peak)]]} />
  </Lab>;
}
