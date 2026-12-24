import React, { useState } from 'react';
import { errorHistory, pidTerms } from './plants.js';
import { Area, c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, samples, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const seconds = 8;
const names = ['Error now', 'Error added up', 'Error trend'];
const colors = [tone.body, tone.second, tone.sensed];

function ErrorTrace({ time, now }) {
  return <Drawing height={270} maxWidth={440} label={`Speed error over eight seconds. At ${time.toFixed(1)} s it is ${now.error.toFixed(2)} metres per second.`}>
    {width => <FigurePlot x={44} y={32} w={width - 60} h={186} xDomain={[0, seconds]} yDomain={[-0.7, 1.15]} xTicks={[0, 2, 4, 6, 8]} yTicks={[-0.5, 0, 0.5, 1]} yLabel="Speed error (m/s)" xLabel="Time (s)">{(px, py) => <>
      <line x1={px(0)} x2={px(seconds)} y1={py(0)} y2={py(0)} stroke={tone.world} strokeWidth="1.6" />
      {time > 0 && <Area points={samples(t => errorHistory(t).error, 0, time, 60)} px={px} py={py} tone={tone.second} opacity={0.26} />}
      <Curve points={samples(t => errorHistory(t).error, 0, seconds, 120)} px={px} py={py} tone={c.muted} width={1.8} dash="4 4" />
      {time > 0 && <Curve points={samples(t => errorHistory(t).error, 0, time, 100)} px={px} py={py} tone={tone.fault} width={3} />}
      <Curve points={[[Math.max(0, time - 0.6), now.error - Math.min(time, 0.6) * now.slope], [Math.min(seconds, time + 0.6), now.error + Math.min(seconds - time, 0.6) * now.slope]]} px={px} py={py} tone={tone.sensed} width={3.6} />
      <circle cx={px(time)} cy={py(now.error)} r="6" fill={tone.body} stroke={c.plot} strokeWidth="2" />
    </>}</FigurePlot>}
  </Drawing>;
}

function TermBars({ terms, command }) {
  return <Drawing height={270} maxWidth={440} label={`Contributions ${terms.map(term => term.toFixed(2)).join(', ')} volts. Command ${command.toFixed(2)} volts.`}>
    {width => {
      const s = (width - 24) / 9;
      const zero = 12 + 4.5 * s;
      const bar = (value, y, color, name, strong) => <g key={name}>
        <Label x={12} y={y - 5} anchor="start" size={13}>{name}</Label><Label x={width - 12} y={y - 5} anchor="end" size={13} mono>{inUnit('V')(value)}</Label>
        <rect x={Math.min(zero, zero + value * s)} y={y} width={Math.max(1.5, Math.abs(value) * s)} height="20" rx="2" fill={color} fillOpacity={strong ? 0.75 : 0.5} stroke={color} strokeWidth="1.5" />
      </g>;
      return <>
        {terms.map((term, i) => bar(term, 28 + i * 56, colors[i], names[i]))}
        <line x1="12" x2={width - 12} y1="184" y2="184" stroke={c.grid} strokeWidth="1.6" />
        {bar(command, 214, tone.wanted, 'Command', true)}
        <line x1={zero} x2={zero} y1="26" y2="240" stroke={c.ink} strokeWidth="1.6" />
        <Label x={zero} y={260} size={13} tone={c.muted}>slower ← 0 → faster</Label>
      </>;
    }}
  </Drawing>;
}

export default function PidLab() {
  const [proportional, setProportional] = useState(2);
  const [integral, setIntegral] = useState(1);
  const [derivative, setDerivative] = useState(0.5);
  const clock = usePlayhead({ duration: seconds, rate: 1, step: 0.5, initial: 1 });
  const now = errorHistory(clock.time);
  const { terms, command } = pidTerms(now, { proportional, integral, derivative });
  return <Lab caption="Move through time and watch what each term looks at. The dot is the error now. The shaded area is the error added up so far, and area below zero takes away. The short line is the trend. The error history here is a fixed recording, so changing a gain changes the command but not the trace.">
    <StagePair>
      <PlotStage formula="a recorded error"><ErrorTrace time={clock.time} now={now} /></PlotStage>
      <PlotStage formula="what each term adds"><TermBars terms={terms} command={command} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s', 1)(clock.time)} of 8.0 s`} />
    <Legend items={names.map((name, i) => [name, colors[i]])} />
    <ControlGroup title="Gains">
      <Slider name="Proportional Kp" value={proportional} min={0} max={4} step={0.25} onChange={setProportional} format={inUnit('V/(m/s)')} />
      <Slider name="Integral Ki" value={integral} min={0} max={2} step={0.25} onChange={setIntegral} format={inUnit('V/m')} />
      <Slider name="Derivative Kd" value={derivative} min={0} max={1} step={0.25} onChange={setDerivative} format={inUnit('V/(m/s²)')} />
    </ControlGroup>
    <Metrics items={[['Error now', inUnit('m/s')(now.error)], ['Error added up', inUnit('m')(now.area)], ['Error trend', inUnit('m/s²')(now.slope)], ['Command', inUnit('V')(command)]]} />
  </Lab>;
}
