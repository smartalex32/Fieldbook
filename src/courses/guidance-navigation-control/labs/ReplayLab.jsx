import React, { useState } from 'react';
import { inspectionReplay } from '../implementation/cart.js';
import { c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Ground, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverSide, Segmented, Slider, tone, usePlayhead } from './LabParts.jsx';

function Aisle({ row }) {
  return <Drawing height={176} maxWidth={620} label={`At ${row.time.toFixed(1)} seconds the cart is at ${row.position.toFixed(2)} metres and the estimate is ${row.estimate.toFixed(2)} metres.`}>
    {width => {
      const at = value => 44 + value * (width - 92) / 5;
      return <>
        <rect x={at(3.9)} y="40" width={at(4.1) - at(3.9)} height="84" fill={tone.wanted} fillOpacity=".25" /><Label x={at(4)} y={30} size={13} tone={tone.wanted}>bay</Label>
        <Ground x1={8} x2={width - 8} y={124} />
        <g opacity=".5"><RoverSide x={at(row.estimate)} ground={124} mast={false} scale={0.86} color={tone.sensed} /></g><RoverSide x={at(row.position)} ground={124} mast={false} scale={0.86} />
        <path d={`M${at(row.reference)} 66V124`} stroke={tone.wanted} strokeWidth="2.6" strokeDasharray="5 3" />
        {row.fix !== null && <path d={`M${at(row.position) - 7} 146l7 -12l7 12z`} fill={tone.second} />}
        <Label x={8} y={20} anchor="start" size={13} tone={tone.second}>{row.fix !== null ? 'marker seen now' : ''}</Label>
        <Label x={8} y={168} anchor="start" size={13} tone={tone.sensed}>{`estimate ${inUnit('m')(row.estimate)}`}</Label><Label x={width - 8} y={168} anchor="end" size={13}>{`real ${inUnit('m')(row.position)}`}</Label>
      </>;
    }}
  </Drawing>;
}

function Errors({ trace, index, useFixes }) {
  const peak = Math.max(...trace.map(row => Math.abs(row.reference - row.position)), ...trace.map(row => Math.abs(row.estimate - row.position)));
  const top = Math.max(0.4, Math.ceil(peak * 5) / 5);
  return <Drawing height={250} maxWidth={620} label="Distance of the real cart from its reference and error of the estimate over fourteen seconds">
    {width => <FigurePlot x={52} y={32} w={width - 68} h={166} xDomain={[0, 14]} yDomain={[-top, top]} xTicks={[0, 4, 8, 14]} yTicks={[[-top, '−' + top.toFixed(1)], 0, [top, top.toFixed(1)]]} yLabel="Error (m)" xLabel="Time (s)">{(px, py) => <>
      <rect x={px(0)} y={py(0.1)} width={px(14) - px(0)} height={py(-0.1) - py(0.1)} fill={tone.wanted} fillOpacity=".16" />
      {useFixes && <Label x={width - 10} y={22} anchor="end" size={13} tone={tone.limit}>4 s to 8 s: no markers</Label>}
      {useFixes && <path d={`M${px(4)} 32V198M${px(8)} 32V198`} stroke={tone.limit} strokeWidth="1.6" strokeDasharray="4 4" />}
      <line x1={px(0)} x2={px(14)} y1={py(0)} y2={py(0)} stroke={tone.world} strokeWidth="1.6" />
      <Curve points={trace.map(row => [row.time, row.estimate - row.position])} px={px} py={py} tone={tone.sensed} dash="6 4" />
      <Curve points={trace.map(row => [row.time, row.reference - row.position])} px={px} py={py} width={3} />
      {trace.filter(row => row.fix !== null).map(row => <path key={row.time} d={`M${px(row.time) - 6} ${198}l6 -10l6 10z`} fill={tone.second} />)}
      <circle cx={px(trace[index].time)} cy={py(trace[index].reference - trace[index].position)} r="6" fill={tone.body} stroke={c.plot} strokeWidth="2" />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function ReplayLab() {
  const [useFixes, setFixes] = useState(true);
  const [bias, setBias] = useState(35);
  const [solver, setSolver] = useState(0);
  const clock = usePlayhead({ duration: 14, rate: 2, step: 0.5, initial: 7 });
  const settings = { useFixes, odometryBias: bias / 1000 };
  const { trace, metrics } = inspectionReplay({ ...settings, eulerSubsteps: solver || undefined });
  const exact = inspectionReplay(settings).trace;
  const gap = Math.max(...trace.map((row, i) => Math.abs(row.position - exact[i].position)));
  const index = Math.min(trace.length - 1, Math.round(clock.time * 10));
  return <Lab caption="The controller only ever sees the estimate, drawn as the faint cart. The shaded strip is the 0.10 m the claim allows, and it is judged at 14 s on the real, simulated cart. Triangles are floor markers. Change one setting at a time and compare.">
    <PlotStage formula="the cart in the aisle"><Aisle row={trace[index]} /></PlotStage>
    <PlotStage formula="errors over the whole run" status={metrics.passes ? 'claim holds' : 'claim fails'} tone={metrics.passes ? 'success' : 'danger'}><Errors {...{ trace, index, useFixes }} /></PlotStage>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s', 1)(clock.time)} of 14.0 s`} />
    <Legend items={[['Real cart, behind its reference', tone.body], ['Error of the estimate', tone.sensed, 'dashed'], ['Floor marker', tone.second]]} />
    <ChipToggle label="Use floor markers" checked={useFixes} onChange={setFixes} />
    <ControlGroup title="Cart">
      <Slider name="Wheel speed bias" value={bias} min={-60} max={60} step={5} onChange={setBias} format={value => inUnit('m/s', 3)(value / 1000)} />
    </ControlGroup>
    <Segmented label="Solver steps per 0.1 s" value={solver} onChange={setSolver} options={[[0, 'Exact'], [1, '1'], [4, '4'], [8, '8']]} />
    <Metrics items={[['Final true error', inUnit('m', 3)(metrics.finalError)], ['Largest command', inUnit('m/s', 3)(metrics.peakCommand)], ['Largest solver difference', solver ? inUnit('mm', 1)(gap * 1000) : 'none: exact run']]} />
  </Lab>;
}
