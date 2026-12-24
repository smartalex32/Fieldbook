import React, { useState } from 'react';
import { aisle, pursueAisle } from './plants.js';
import { c, ControlGroup, Drawing, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverTop, Slider, Target, tone, usePlayhead } from './LabParts.jsx';

const aisleHalf = 0.6; // metres
const cartHalf = 19 / 66; // RoverTop is 38 units wide, drawn here at 66 units per metre

function Floor({ trace, index, lookahead }) {
  const now = trace[index];
  return <Drawing height={width => Math.min(66, (width - 40) / 5.6) * 4.25 + 44} maxWidth={620} label={`Cart ${now.offset.toFixed(2)} metres from the aisle line, aiming ${lookahead.toFixed(1)} metres ahead.`}>
    {(width, height) => {
      const s = Math.min(66, (width - 40) / 5.6);
      const at = ([x, y]) => [(width - 5.2 * s) / 2 + 0.2 * s + x * s, height - 32 - aisleHalf * s - y * s];
      const line = points => 'M' + points.map(p => at(p).map(v => v.toFixed(1)).join(' ')).join('L');
      const [x, y] = at([now.x, now.y]);
      const goal = at(now.goal);
      return <>
        <path d={line(aisle)} fill="none" stroke={tone.world} strokeOpacity=".16" strokeWidth={2 * aisleHalf * s} strokeLinecap="square" />
        <path d={line(aisle)} fill="none" stroke={tone.wanted} strokeWidth="2.6" strokeDasharray="7 5" />
        <path d={line(trace.map(row => [row.x, row.y]))} fill="none" stroke={tone.body} strokeOpacity=".4" strokeWidth="2" />
        <path d={line(trace.slice(0, index + 1).map(row => [row.x, row.y]))} fill="none" stroke={tone.body} strokeWidth="3.4" />
        <line x1={x} y1={y} x2={goal[0]} y2={goal[1]} stroke={tone.sensed} strokeWidth="2.2" strokeDasharray="6 4" />
        <RoverTop x={x} y={y} heading={now.heading * 180 / Math.PI} scale={s / 66} />
        <Target x={goal[0]} y={goal[1]} r={5.5} />
        <Label x={8} y={20} anchor="start" size={13} tone={Math.abs(now.wanted) > Math.abs(now.yaw) + 1e-9 ? tone.limit : c.muted}>{Math.abs(now.wanted) > Math.abs(now.yaw) + 1e-9 ? 'turn is at its limit' : 'turn is within its limit'}</Label>
        <Label x={width / 2} y={height - 8} size={13} tone={c.muted}>aisle: 1.2 m wide, with a corner</Label>
      </>;
    }}
  </Drawing>;
}

export default function PursuitLab() {
  const [lookahead, setLookahead] = useState(1);
  const [speed, setSpeed] = useState(0.6);
  const [yawLimit, setYawLimit] = useState(0.6);
  const trace = pursueAisle({ lookahead, speed, yawLimit });
  const clock = usePlayhead({ duration: 1, rate: 0.12, step: 0.05, initial: 0.55 });
  const index = Math.min(trace.length - 1, Math.round(clock.time * (trace.length - 1)));
  const worst = Math.max(...trace.filter(row => row.x > 2).map(row => row.offset));
  const outside = worst + cartHalf > aisleHalf;
  const limited = trace.filter(row => Math.abs(row.wanted) > yawLimit + 1e-9).length / trace.length;
  return <Lab caption="The ring is the point the cart aims at. Bring it close and the cart follows the line more exactly but needs a sharp turn. If the turn limit is too low for that, it runs wide. Send the ring far ahead and the cart cuts the corner.">
    <PlotStage formula="aim at a point on the line" status={outside ? 'part of the cart leaves the aisle' : 'whole cart stays in the aisle'} tone={outside ? 'danger' : 'success'}><Floor {...{ trace, index, lookahead }} /></PlotStage>
    <Playback clock={clock} stepLabel="Step" readout={`${trace[index].time.toFixed(1)} s`} />
    <Legend items={[['Cart', tone.body], ['Aisle line and aim point', tone.wanted, 'dashed'], ['Lookahead', tone.sensed, 'dashed']]} />
    <ControlGroup title="Steering">
      <Slider name="Lookahead distance" value={lookahead} min={0.4} max={2} step={0.1} onChange={setLookahead} format={inUnit('m', 1)} />
      <Slider name="Forward speed" value={speed} min={0.2} max={0.8} step={0.1} onChange={setSpeed} format={inUnit('m/s', 1)} />
      <Slider name="Turn limit" value={yawLimit} min={0.5} max={2} step={0.1} onChange={setYawLimit} format={inUnit('rad/s', 1)} />
    </ControlGroup>
    <Metrics items={[['Farthest from the line at the corner', inUnit('m')(worst)], ['Turn asked for now', inUnit('rad/s')(trace[index].wanted)], ['Time spent at the turn limit', `${(limited * 100).toFixed(0)}%`]]} />
  </Lab>;
}
