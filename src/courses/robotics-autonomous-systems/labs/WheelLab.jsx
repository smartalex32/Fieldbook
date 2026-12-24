import React, { useState } from 'react';
import { degrees } from './geometry.js';
import { bodyRates, drivePose, wheelRadius } from './motion.js';
import {
  angleText, c, ControlGroup, Drawing, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, pointText, RoverTop, samples, Slider, tone, usePlayhead,
} from './LabParts.jsx';

const seconds = 4;

function Floor({ left, right, real, time, compare }) {
  const { speed, yaw } = bodyRates(...real);
  return <Drawing height={320} maxWidth={560} label={`Rover seen from above after ${time.toFixed(1)} s, at ${pointText(drivePose(...real, time).slice(0, 2))} forward and left.`}>
    {width => {
      // Both wheels at the slider limit cover up to 2.5 m either way, plus the rover itself.
      const s = Math.min(50, (width - 24) / 5.6);
      const [ox, oy] = [width / 2, 160];
      const at = ([forward, side]) => [ox - side * s, oy - forward * s];
      const path = rates => 'M' + samples(value => value, 0, time, 60).map(([value]) => at(drivePose(...rates, value)).map(part => part.toFixed(1)).join(' ')).join('L');
      const pose = drivePose(...real, time);
      const guess = drivePose(left, right, time);
      const radius = Math.abs(yaw) > 0.02 ? speed / yaw : null;
      return <>
        <g stroke={c.grid} strokeWidth="1.2">
          {[-2, -1, 0, 1, 2].map(value => <g key={value}><line x1={ox + value * s} x2={ox + value * s} y1={oy - 2.8 * s} y2={oy + 2.8 * s} /><line x1={ox - 2.5 * s} x2={ox + 2.5 * s} y1={oy + value * s} y2={oy + value * s} /></g>)}
        </g>
        <Label x={8} y={20} anchor="start" size={13} tone={c.muted}>1 m squares</Label>
        <RoverTop x={ox} y={oy} heading={90} scale={s / 58 * 0.9} ghost />
        {!compare && radius !== null && Math.abs(radius) < 2.4 && <g>
          <path d={`M${ox} ${oy}H${ox - radius * s}`} stroke={tone.world} strokeWidth="1.6" strokeDasharray="4 4" />
          <circle cx={ox - radius * s} cy={oy} r="4.5" fill={c.ink} />
        </g>}
        <path d={path(real)} fill="none" stroke={tone.body} strokeWidth="3" />
        {compare && <>
          <path d={path([left, right])} fill="none" stroke={tone.sensed} strokeWidth="2.6" strokeDasharray="6 4" />
          <RoverTop x={at(guess)[0]} y={at(guess)[1]} heading={90 + degrees(guess[2])} scale={s / 58 * 0.9} color={tone.sensed} />
        </>}
        <RoverTop x={at(pose)[0]} y={at(pose)[1]} heading={90 + degrees(pose[2])} scale={s / 58 * 0.9} />
      </>;
    }}
  </Drawing>;
}

const rateText = inUnit('rad/s', 1);

export default function WheelLab({ compare = false, initialLeft = 4, initialRight = 6 }) {
  const [left, setLeft] = useState(initialLeft);
  const [right, setRight] = useState(initialRight);
  const [slip, setSlip] = useState(compare ? 20 : 0);
  const [bias, setBias] = useState(0);
  const clock = usePlayhead({ duration: seconds, rate: 1, step: 0.25, initial: compare ? seconds : 2 });
  const real = [left * (1 - slip / 100), right * (1 - slip / 100) * (1 + bias / 100)];
  const { speed, yaw } = bodyRates(left, right);
  const pose = drivePose(...real, clock.time);
  const guess = drivePose(left, right, clock.time);
  const moving = Math.abs(yaw) < 1e-9 ? (speed === 0 ? 'standing still' : 'straight') : speed === 0 ? 'spin on the spot' : yaw > 0 ? 'turning left' : 'turning right';
  return <Lab caption={compare
    ? 'The solid rover is where it really is. The dashed path is what the wheel counters report. Slip makes the real path shorter. If the right wheel is slightly larger than the software believes, the real path bends away.'
    : 'The small dot is the turning centre. It is halfway between the wheels when they turn equally in opposite directions, and it moves far away as the wheel speeds become equal. Then the path is straight.'}>
    <PlotStage formula={compare ? 'real path and wheel estimate' : 'path over the floor'} status={compare ? undefined : moving}>
      <Floor left={left} right={right} real={real} time={clock.time} compare={compare} />
    </PlotStage>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s', 1)(clock.time)} of 4.0 s`} />
    {compare && <Legend items={[['Real rover', tone.body], ['Wheel estimate', tone.sensed, 'dashed']]} />}
    <ControlGroup title="Wheels">
      <Slider name="Left wheel" value={left} min={-6} max={6} step={0.5} onChange={setLeft} format={rateText} />
      <Slider name="Right wheel" value={right} min={-6} max={6} step={0.5} onChange={setRight} format={rateText} />
      {compare && <>
        <Slider name="Wheel slip" value={slip} min={0} max={50} step={5} onChange={setSlip} format={value => `${value}%`} />
        <Slider name="Right wheel oversize" value={bias} min={0} max={10} onChange={setBias} format={value => `${value}%`} />
      </>}
    </ControlGroup>
    <Metrics items={compare ? [
      ['Counted distance', inUnit('m')(Math.abs(speed) * clock.time)], ['Position error', inUnit('m')(Math.hypot(pose[0] - guess[0], pose[1] - guess[1]))],
      ['Heading error', angleText(Number(degrees(guess[2] - pose[2]).toFixed(1)))],
    ] : [
      ['Left, right rim speed', `${inUnit('m/s')(left * wheelRadius)}, ${inUnit('m/s')(right * wheelRadius)}`], ['Speed of the middle', inUnit('m/s')(speed)],
      ['Turn rate', inUnit('rad/s')(yaw)], ['Turning radius', Math.abs(yaw) < 1e-9 ? 'none' : inUnit('m')(Math.abs(speed / yaw))],
    ]} />
  </Lab>;
}
