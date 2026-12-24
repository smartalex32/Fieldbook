import React, { useState } from 'react';
import { navigationUncertainty } from './models.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Ground, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverSide, Slider, tone, usePlayhead } from './LabParts.jsx';

const meters = inUnit('m', 3);
const pace = 0.5; // m/s along the aisle, for the picture only

function Aisle({ trace, tick, outage }) {
  const row = trace[tick];
  return <Drawing height={196} maxWidth={620} label={`After ${row.time} seconds the estimate has a standard deviation of ${row.fusedSigma.toFixed(2)} metres.`}>
    {width => {
      const s = (width - 40) / 13;
      const at = value => 34 + (value + 1) * s * 0.96;
      const x = at(row.time * pace);
      const out = t => t >= 4 && t < 4 + outage;
      return <>
        <Label x={8} y={20} anchor="start" size={13}>{row.time === 0 ? 'start' : row.fixed ? 'a mark is seen: the band narrows' : row.time % 2 === 0 ? 'mark missing: only the wheels' : 'between marks: only the wheels'}</Label>
        <rect x={Math.max(4, x - row.fusedSigma * s)} y="52" width={Math.min(width - 4, x + row.fusedSigma * s) - Math.max(4, x - row.fusedSigma * s)} height="88" fill={tone.sensed} fillOpacity=".25" />
        <path d={`M${Math.max(4, x - row.fusedSigma * s)} 52V140M${Math.min(width - 4, x + row.fusedSigma * s)} 52V140`} stroke={tone.sensed} strokeWidth="2" />
        <Ground x1={8} x2={width - 8} y={132} />
        <RoverSide x={x} ground={132} mast={false} scale={0.72} />
        {Array.from({ length: 10 }, (_, k) => 2 * (k + 1)).map(t => <rect key={t} x={at(t * pace) - 5} y="146" width="10" height="10" rx="2" fill={out(t) ? 'none' : tone.wanted} stroke={out(t) ? c.muted : tone.wanted} strokeWidth="1.8" strokeDasharray={out(t) ? '3 2' : undefined} />)}
        <Label x={8} y={182} anchor="start" size={13} tone={tone.wanted}>floor marks</Label><Label x={width - 8} y={182} anchor="end" size={13} tone={c.muted}>dashed: missing</Label>
      </>;
    }}
  </Drawing>;
}

function Spread({ trace, reacquisition, tick, outage }) {
  const top = Math.ceil(trace.at(-1).odometrySigma * 2) / 2;
  return <Drawing height={250} maxWidth={620} label="Position standard deviation with periodic fixes and odometry alone">
    {width => <FigurePlot x={46} y={32} w={width - 62} h={166} xDomain={[0, 20]} yDomain={[0, top]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, [top / 2, String(top / 2)], top]} yLabel="Standard deviation (m)" xLabel="Time (s)">{(px, py) => <>
      <rect x={px(4)} y="32" width={px(4 + outage) - px(4)} height="166" fill={tone.limit} fillOpacity=".13" />
      <Label x={px(4) + 5} y={49} anchor="start" size={13} tone={tone.limit}>{outage > 3 ? 'no fixes' : ''}</Label>
      <Curve points={trace.map(row => [row.time, row.odometrySigma])} px={px} py={py} tone={tone.fault} dash="7 4" />
      <Curve points={trace.flatMap(row => row.fixed ? [[row.time, row.priorSigma], [row.time, row.fusedSigma]] : [[row.time, row.fusedSigma]])} px={px} py={py} tone={tone.sensed} width={3} />
      <circle cx={px(reacquisition.time)} cy={py(reacquisition.priorSigma)} r="5" fill={c.plot} stroke={tone.wanted} strokeWidth="2.8" /><circle cx={px(reacquisition.time)} cy={py(reacquisition.fusedSigma)} r="5" fill={tone.wanted} />
      <circle cx={px(tick)} cy={py(trace[tick].fusedSigma)} r="6" fill={tone.sensed} stroke={c.plot} strokeWidth="2" />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function Navigation() {
  const [processSigma, setProcessSigma] = useState(0.25);
  const [fixSigma, setFixSigma] = useState(0.5);
  const [outage, setOutage] = useState(6);
  const clock = usePlayhead({ duration: 20, rate: 2, step: 1, initial: 9 });
  const { trace, reacquisition } = navigationUncertainty(processSigma, fixSigma, outage);
  const tick = Math.min(20, Math.floor(clock.time + 1e-6));
  return <Lab caption="The shaded band is one standard deviation either side of the estimate. Each second of driving on the wheels alone widens it. Each mark narrows it. The open circle and the filled one below it show the band just before and just after the first mark that returns.">
    <PlotStage formula="cart and its band of doubt"><Aisle {...{ trace, tick, outage }} /></PlotStage>
    <PlotStage formula="width of the band over time"><Spread {...{ trace, reacquisition, tick, outage }} /></PlotStage>
    <Playback clock={clock} stepLabel="Step 1 s" readout={`${tick} of 20 s`} />
    <Legend items={[['With floor marks', tone.sensed], ['Wheels only', tone.fault, 'dashed'], ['First mark to return', tone.wanted]]} />
    <ControlGroup title="Sensors">
      <Slider name="Wheel error per step" value={processSigma} min={0} max={0.75} step={0.05} onChange={setProcessSigma} format={inUnit('m')} />
      <Slider name="Fix error" value={fixSigma} min={0.1} max={2} step={0.1} onChange={setFixSigma} format={inUnit('m')} />
      <Slider name="Fix outage" value={outage} min={2} max={14} step={2} onChange={setOutage} format={inUnit('s', 0)} />
    </ControlGroup>
    <Metrics items={[
      ['First returning fix', reacquisition.time + ' s'], ['Uncertainty just before fix', meters(reacquisition.priorSigma)],
      ['Uncertainty after fix', meters(reacquisition.fusedSigma)], ['Wheels only at 20 s', meters(trace.at(-1).odometrySigma)],
    ]} />
  </Lab>;
}
