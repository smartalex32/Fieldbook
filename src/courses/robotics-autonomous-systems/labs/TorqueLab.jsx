import React, { useState } from 'react';
import { radians } from './geometry.js';
import { gravity, loadTorque } from './motion.js';
import {
  angleText, Arrow, c, ControlGroup, Drawing, inUnit, Lab, Label, Legend, Metrics, PlotStage, Slider, StagePair, tone, Turn,
} from './LabParts.jsx';

function HeldLoad({ mass, reach, angle, holding }) {
  return <Drawing height={296} maxWidth={440} label={`${mass} kg held ${reach} m from the joint at ${angle} degrees. The weight acts ${inUnit('m')(reach * Math.cos(radians(angle)))} sideways from the joint.`}>
    {width => {
      const s = Math.min(190, (width - 104) / 0.6);
      const [ox, oy] = [54, 140];
      const length = Math.min(s, 150) * reach;
      const [x, y] = [ox + length * Math.cos(radians(angle)), oy - length * Math.sin(radians(angle))];
      const size = 18 + mass * 6;
      const pull = 14 + mass * 10;
      return <>
        <path d="M18 80V212" stroke={tone.world} strokeWidth="9" strokeLinecap="round" />
        <path d={`M18 ${oy}H${ox}`} stroke={tone.world} strokeWidth="9" />
        {x - ox > 2 && <>
          <path d={`M${x} ${oy}V${y}`} stroke={tone.fault} strokeWidth="1.4" strokeDasharray="4 3" />
          <path d={`M${ox} ${oy}H${x}`} stroke={tone.fault} strokeWidth="3" strokeDasharray="6 4" />
        </>}
        <path d={`M${ox} ${oy}L${x} ${y}`} stroke={tone.body} strokeWidth="9" strokeLinecap="round" />
        <circle cx={ox} cy={oy} r="8" fill={c.plot} stroke={c.ink} strokeWidth="2" />
        {holding > 0.05 && <Turn cx={ox} cy={oy} r={30} from={angle - 40} to={angle + 45} color={tone.body} width={1.6 + holding / 4} />}
        <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx="3" fill={c.plot} />
        <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx="3" fill={tone.wanted} fillOpacity=".35" stroke={tone.wanted} strokeWidth="2" />
        <Arrow x1={x} y1={y + size / 2} x2={x} y2={y + size / 2 + pull} color={tone.fault} width={3.4} />
        <Label x={width - 8} y={20} anchor="end" size={13} tone={tone.fault}>{`weight ${inUnit('N', 1)(mass * gravity)}`}</Label>
        <Label x={width - 8} y={39} anchor="end" size={13} tone={tone.fault}>{`acts ${inUnit('m')(reach * Math.cos(radians(angle)))} out`}</Label>
      </>;
    }}
  </Drawing>;
}

function TorqueBars({ holding, speeding, limit }) {
  const total = holding + speeding;
  return <Drawing height={296} maxWidth={440} label={`Holding ${inUnit('N·m')(holding)}, speeding up ${inUnit('N·m')(speeding)}, motor limit ${inUnit('N·m', 1)(limit)}.`}>
    {width => {
      const top = 24;
      const y = value => 256 - value * 216 / 22;
      const x = width / 2 - 34;
      return <>
        {[0, 5, 10, 15, 20].map(value => <g key={value}>
          <line x1="34" x2={width - 8} y1={y(value)} y2={y(value)} stroke={c.grid} strokeWidth="1.4" />
          <Label x={28} y={y(value) + 4.5} anchor="end" size={13} mono tone={c.muted}>{value}</Label>
        </g>)}
        <Label x={8} y={top - 6} anchor="start" size={13}>Torque (N·m)</Label>
        <rect x={x} y={y(holding)} width="68" height={y(0) - y(holding)} fill={tone.body} fillOpacity=".35" stroke={tone.body} strokeWidth="2" />
        <rect x={x} y={y(total)} width="68" height={y(holding) - y(total)} fill={tone.wanted} fillOpacity=".45" stroke={tone.wanted} strokeWidth="2" />
        <line x1="34" x2={width - 8} y1={y(limit)} y2={y(limit)} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
        <Label x={width - 8} y={y(limit) - 7} anchor="end" size={13} tone={tone.limit}>motor limit</Label>
        <Label x={width / 2} y={280} size={13}>{`needs ${inUnit('N·m')(total)}`}</Label>
      </>;
    }}
  </Drawing>;
}

export default function TorqueLab() {
  const [mass, setMass] = useState(1);
  const [reach, setReach] = useState(0.4);
  const [angle, setAngle] = useState(0);
  const [acceleration, setAcceleration] = useState(2);
  const [limit, setLimit] = useState(5);
  const { holding, speeding } = loadTorque(mass, reach, angle, acceleration);
  const enough = holding + speeding <= limit;
  return <Lab caption="Raise the arm and the sideways distance from the joint to the load shrinks. The holding torque shrinks with it. The torque for speeding up does not depend on the angle.">
    <StagePair>
      <PlotStage formula="weight × sideways distance"><HeldLoad mass={mass} reach={reach} angle={angle} holding={holding} /></PlotStage>
      <PlotStage formula="what the motor must supply" status={enough ? 'motor can do it' : 'motor too weak'} tone={enough ? 'success' : 'danger'}><TorqueBars holding={holding} speeding={speeding} limit={limit} /></PlotStage>
    </StagePair>
    <Legend items={[['Hold against gravity', tone.body, 'band'], ['Speed up', tone.wanted, 'band'], ['Sideways distance', tone.fault, 'dashed']]} />
    <ControlGroup title="Load and motion">
      <Slider name="Load" value={mass} min={0.5} max={3} step={0.5} onChange={setMass} format={inUnit('kg', 1)} />
      <Slider name="Arm length" value={reach} min={0.1} max={0.6} step={0.05} onChange={setReach} format={inUnit('m')} />
      <Slider name="Angle above level" value={angle} min={-90} max={90} step={5} onChange={setAngle} format={angleText} />
      <Slider name="Acceleration" value={acceleration} min={0} max={4} step={0.5} onChange={setAcceleration} format={inUnit('rad/s²', 1)} />
      <Slider name="Motor limit" value={limit} min={1} max={20} step={0.5} onChange={setLimit} format={inUnit('N·m', 1)} />
    </ControlGroup>
    <Metrics items={[['Hold against gravity', inUnit('N·m')(holding)], ['Speed up', inUnit('N·m')(speeding)], ['Total', inUnit('N·m')(holding + speeding)]]} />
  </Lab>;
}
