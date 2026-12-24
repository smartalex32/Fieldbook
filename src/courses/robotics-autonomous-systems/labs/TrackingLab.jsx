import React, { useState } from 'react';
import { degrees, radians } from './geometry.js';
import { trackJoint } from './motion.js';
import {
  c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, Slider, StagePair, tone, Turn, usePlayhead,
} from './LabParts.jsx';

const target = 40;
const seconds = 3;

function JointView({ angle, torque, limited }) {
  return <Drawing height={300} maxWidth={440} label={`The arm is at ${angle.toFixed(0)} degrees and the target is ${target} degrees. The motor gives ${inUnit('N·m', 1)(torque)}.`}>
    {width => {
      const [ox, oy] = [60, 226];
      const length = Math.min(200, width - 100);
      const end = value => [ox + length * Math.cos(radians(value)), oy - length * Math.sin(radians(value))];
      const [x, y] = end(angle);
      return <>
        <path d={`M${ox} ${oy}V276M${ox - 30} 276H${ox + 30}`} stroke={tone.world} strokeWidth="8" strokeLinecap="round" />
        <path d={`M${ox} ${oy}L${end(target).join(' ')}`} stroke={tone.wanted} strokeWidth="3" strokeDasharray="7 5" />
        <Label x={end(target)[0]} y={end(target)[1] - 14} size={13} tone={tone.wanted}>target 40°</Label>
        <path d={`M${ox} ${oy}L${x} ${y}`} stroke={tone.body} strokeWidth="10" strokeLinecap="round" />
        <circle cx={ox} cy={oy} r="8" fill={c.plot} stroke={c.ink} strokeWidth="2" />
        <circle cx={x} cy={y} r="13" fill={tone.body} fillOpacity=".5" stroke={tone.body} strokeWidth="2" />
        {Math.abs(torque) > 0.15 && <Turn cx={ox} cy={oy} r={40} from={torque > 0 ? angle - 45 : angle + 45} to={torque > 0 ? angle + 45 : angle - 45} color={limited ? tone.limit : tone.wanted} width={1.6 + Math.abs(torque) / 2} />}
        <Label x={8} y={20} anchor="start" size={13}>{`arm at ${angle.toFixed(0).replace('-', '−')}°`}</Label>
        <Label x={8} y={39} anchor="start" size={13} tone={limited ? tone.limit : tone.wanted}>{`motor ${inUnit('N·m', 1)(torque)}`}</Label>
      </>;
    }}
  </Drawing>;
}

function Traces({ trace, index, limit }) {
  const time = trace[index].time;
  return <Drawing height={300} maxWidth={440} label="Joint angle and motor torque over three seconds, with the target and the motor limit dashed.">
    {width => <>
      <FigurePlot x={44} y={32} w={width - 60} h={92} xDomain={[0, seconds]} yDomain={[-10, 80]} yTicks={[0, 40, 80]} yLabel="Joint angle (°)">
        {(px, py) => <>
          <line x1={px(0)} x2={px(seconds)} y1={py(target)} y2={py(target)} stroke={tone.wanted} strokeWidth="2" strokeDasharray="7 5" />
          <Curve points={trace.map(item => [item.time, Math.min(80, degrees(item.angle))])} px={px} py={py} tone={tone.body} width={2.8} />
          <circle cx={px(time)} cy={py(Math.min(80, degrees(trace[index].angle)))} r="6" fill={tone.body} stroke={c.plot} strokeWidth="2" />
        </>}
      </FigurePlot>
      <FigurePlot x={44} y={164} w={width - 60} h={84} xDomain={[0, seconds]} yDomain={[-10, 10]} xTicks={[0, 1, 2, 3]} yTicks={[-10, 0, 10]} yLabel="Motor torque (N·m)" xLabel="Time (s)">
        {(px, py) => <>
          {[-limit, limit].map(value => <line key={value} x1={px(0)} x2={px(seconds)} y1={py(value)} y2={py(value)} stroke={tone.limit} strokeWidth="2" strokeDasharray="4 3" />)}
          <Curve points={trace.map(item => [item.time, item.torque])} px={px} py={py} tone={tone.wanted} />
          <circle cx={px(time)} cy={py(trace[index].torque)} r="6" fill={tone.wanted} stroke={c.plot} strokeWidth="2" />
        </>}
      </FigurePlot>
    </>}
  </Drawing>;
}

export default function TrackingLab() {
  const [compensate, setCompensate] = useState(false);
  const [stiffness, setStiffness] = useState(12);
  const [damping, setDamping] = useState(1);
  const [limit, setLimit] = useState(8);
  const clock = usePlayhead({ duration: seconds, rate: 1, step: 0.1, initial: seconds });
  const trace = trackJoint({ target, stiffness, damping, limit, compensate, seconds });
  const index = Math.min(trace.length - 1, Math.round(clock.time / 0.02));
  const now = trace[index];
  const limited = Math.abs(now.wanted) > limit + 1e-9;
  const last = degrees(trace.at(-1).angle);
  const settled = Math.abs(trace.at(-1).rate) < 0.05;
  const peak = Math.max(...trace.map(item => degrees(item.angle)));
  return <Lab caption="The motor pushes harder the farther the arm is from its target. Without gravity help it needs some leftover error just to hold the load up. Position gain sets how hard it pushes back and speed gain sets how strongly it resists fast motion.">
    <StagePair>
      <PlotStage formula="lift a 1 kg load" status={limited ? 'motor at its limit' : undefined} tone="signal"><JointView angle={degrees(now.angle)} torque={now.torque} limited={limited} /></PlotStage>
      <PlotStage formula="what happened"><Traces trace={trace} index={index} limit={limit} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s', 1)(clock.time)} of 3.0 s`} />
    <Legend items={[['Arm', tone.body], ['Target angle and motor torque', tone.wanted], ['Motor limit', tone.limit, 'dashed']]} />
    <ChipToggle label="Add gravity help" checked={compensate} onChange={setCompensate} />
    <ControlGroup title="Controller">
      <Slider name="Position gain Kp" value={stiffness} min={2} max={40} step={2} onChange={setStiffness} format={inUnit('N·m/rad', 0)} />
      <Slider name="Speed gain Kd" value={damping} min={0} max={4} step={0.25} onChange={setDamping} format={inUnit('N·m·s/rad')} />
      <Slider name="Motor limit" value={limit} min={2} max={10} step={0.5} onChange={setLimit} format={inUnit('N·m', 1)} />
    </ControlGroup>
    <Metrics items={[['Angle after 3 s', settled ? inUnit('°', 1)(last) : `${inUnit('°', 1)(last)}, still moving`], ['Short of the target', inUnit('°', 1)(target - last)], ['Highest angle', inUnit('°', 1)(peak)]]} />
  </Lab>;
}
