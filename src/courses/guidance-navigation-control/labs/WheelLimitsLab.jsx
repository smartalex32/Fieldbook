import React, { useState } from 'react';
import { rimSpeeds } from './plants.js';
import { c, ControlGroup, Drawing, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverTop, samples, Segmented, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const track = 0.4;
const seconds = 3;
const pose = (speed, yaw, t) => Math.abs(yaw) < 1e-9 ? [speed * t, 0, 0] : [speed / yaw * Math.sin(yaw * t), speed / yaw * (1 - Math.cos(yaw * t)), yaw * t];

function Paths({ wanted, given, time }) {
  return <Drawing height={320} maxWidth={440} label={`Asked for ${wanted.speed.toFixed(2)} metres per second and ${wanted.yaw.toFixed(2)} radians per second. Delivered ${given.speed.toFixed(2)} and ${given.yaw.toFixed(2)}.`}>
    {width => {
      const s = Math.min(88, (width / 2 - 30) / 1.75);
      const [ox, oy] = [width / 2, 256];
      const at = ([forward, left]) => [ox - left * s, oy - forward * s];
      const line = (v, w, end) => 'M' + samples(t => t, 0, end, 60).map(([t]) => at(pose(v, w, t)).map(n => n.toFixed(1)).join(' ')).join('L');
      const a = pose(wanted.speed, wanted.yaw, time);
      const b = pose(given.speed, given.yaw, time);
      return <>
        <path d={line(wanted.speed, wanted.yaw, seconds)} fill="none" stroke={tone.wanted} strokeWidth="2.6" strokeDasharray="7 5" />
        <path d={line(given.speed, given.yaw, Math.max(0.02, time))} fill="none" stroke={tone.body} strokeWidth="3.4" />
        <RoverTop x={at(a)[0]} y={at(a)[1]} heading={90 + a[2] * 180 / Math.PI} ghost color={tone.wanted} />
        <RoverTop x={at(b)[0]} y={at(b)[1]} heading={90 + b[2] * 180 / Math.PI} />
        <Label x={ox} y={312} size={13} tone={c.muted}>starts here, facing up</Label>
      </>;
    }}
  </Drawing>;
}

function Wheels({ command, limit }) {
  return <Drawing height={320} maxWidth={440} label={`Left wheel asked ${command.wanted[0].toFixed(2)}, given ${command.given[0].toFixed(2)}. Right wheel asked ${command.wanted[1].toFixed(2)}, given ${command.given[1].toFixed(2)} metres per second.`}>
    {width => {
      const zero = 170;
      const s = 82;
      return <>
        {[limit, -limit].map(v => <line key={v} x1="12" x2={width - 12} y1={zero - v * s} y2={zero - v * s} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" />)}
        <Label x={width / 2} y={zero - limit * s - 8} size={13} tone={tone.limit}>limit</Label>
        {['Left wheel', 'Right wheel'].map((name, i) => { const x = width * (i ? 0.75 : 0.25); const [ask, got] = [command.wanted[i], command.given[i]]; return <g key={name}>
          <rect x={x - 26} y={Math.min(zero, zero - ask * s)} width="52" height={Math.max(1.5, Math.abs(ask) * s)} fill="none" stroke={tone.wanted} strokeWidth="2.2" strokeDasharray="5 3" />
          <rect x={x - 17} y={Math.min(zero, zero - got * s)} width="34" height={Math.max(1.5, Math.abs(got) * s)} fill={tone.body} fillOpacity=".6" />
          <Label x={x} y={20} size={13}>{name}</Label>
          <Label x={x} y={294} size={13} tone={tone.wanted}>{`asked ${inUnit('')(ask).trim()}`}</Label><Label x={x} y={312} size={13} tone={tone.body}>{`given ${inUnit('')(got).trim()} m/s`}</Label>
        </g>; })}
        <line x1="12" x2={width - 12} y1={zero} y2={zero} stroke={c.ink} strokeWidth="1.8" />
      </>;
    }}
  </Drawing>;
}

const radius = (speed, yaw) => Math.abs(yaw) < 1e-9 ? 'straight' : Math.abs(speed) < 1e-9 ? 'spins on the spot' : inUnit('m')(Math.abs(speed / yaw));

export default function WheelLimitsLab() {
  const [speed, setSpeed] = useState(0.6);
  const [yaw, setYaw] = useState(1);
  const [limit, setLimit] = useState(0.6);
  const [method, setMethod] = useState('clip');
  const clock = usePlayhead({ duration: seconds, rate: 1, step: 0.25, initial: 2 });
  const command = rimSpeeds({ speed, yaw, track, limit, method });
  const over = command.share < 1 - 1e-9;
  return <Lab caption="Dashed shapes are what the tracker asked for. Solid shapes are what the wheels can give. Cutting each wheel at the limit changes the difference between the wheels, so the cart leaves the curve. Slowing both by the same factor keeps the curve, but the cart falls behind its timetable.">
    <StagePair>
      <PlotStage formula="path over the floor"><Paths wanted={{ speed, yaw }} given={command} time={clock.time} /></PlotStage>
      <PlotStage formula="speed at each wheel rim" status={over ? 'over the limit' : 'within the limit'} tone={over ? 'signal' : 'success'}><Wheels {...{ command, limit }} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s')(clock.time)} of 3.00 s`} />
    <Segmented label="When a wheel is over the limit" value={method} onChange={setMethod} options={[['clip', 'Cut each wheel at the limit'], ['scale', 'Slow both by the same factor']]} />
    <ControlGroup title="Command">
      <Slider name="Forward speed" value={speed} min={0} max={0.8} step={0.1} onChange={setSpeed} format={inUnit('m/s', 1)} />
      <Slider name="Turn rate" value={yaw} min={-2} max={2} step={0.25} onChange={setYaw} format={inUnit('rad/s')} />
      <Slider name="Wheel limit" value={limit} min={0.3} max={1.2} step={0.05} onChange={setLimit} format={inUnit('m/s')} />
    </ControlGroup>
    <Legend items={[['Asked for', tone.wanted, 'dashed'], ['Delivered', tone.body], ['Wheel limit', tone.limit, 'dashed']]} />
    <Metrics items={[['Turning radius asked for', radius(speed, yaw)], ['Turning radius delivered', radius(command.speed, command.yaw)], ['Forward speed delivered', inUnit('m/s')(command.speed)]]} />
  </Lab>;
}
