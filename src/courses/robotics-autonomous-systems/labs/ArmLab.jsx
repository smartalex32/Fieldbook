import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { armJacobian, armLengths, armPose, degrees, inverseArm, radians } from './geometry.js';

const ticks = [-1, -0.5, 0, 0.5, 1];
const formatAngle = value => `${value}°`;
const formatMetres = value => `${value.toFixed(2)} m`;

export default function ArmLab({ mode = 'joints', shoulder = 25, elbow = 65 }) {
  const [q1, setQ1] = useState(shoulder);
  const [q2, setQ2] = useState(elbow);
  const [targetX, setTargetX] = useState(0.4);
  const [targetY, setTargetY] = useState(0.6);
  const [branch, setBranch] = useState(0);
  const targetMode = mode === 'target';
  const inverse = targetMode ? inverseArm([targetX, targetY]) : null;
  const joints = targetMode ? (inverse.solutions[branch] ?? inverse.solutions[0]) : [radians(q1), radians(q2)];
  const pose = joints ? armPose(joints) : null;
  const jacobian = joints ? armJacobian(joints) : null;
  const outer = armLengths[0] + armLengths[1];
  const inner = armLengths[0] - armLengths[1];
  const status = inverse?.status === 'boundary' ? 'Reach boundary' : inverse?.status ?? 'Joint input';

  return <>
    <div className="extra-controls">
      {targetMode ? <>
        <Slider name="Target x (m)" value={targetX} min={-1.2} max={1.2} step={0.05} onChange={setTargetX} format={formatMetres} />
        <Slider name="Target y (m)" value={targetY} min={-1.2} max={1.2} step={0.05} onChange={setTargetY} format={formatMetres} />
        <label className="lab-control extra-control">
          <span>Elbow branch</span>
          <select value={branch} onChange={event => setBranch(Number(event.target.value))}>
            <option value={0}>Positive bend</option>
            <option value={1}>Negative bend</option>
          </select>
        </label>
      </> : <>
        <Slider name="Shoulder (°)" value={q1} min={-180} max={180} step={1} onChange={setQ1} format={formatAngle} />
        <Slider name="Elbow (°)" value={q2} min={-180} max={180} step={1} onChange={setQ2} format={formatAngle} />
      </>}
    </div>
    <Axes label={`Planar arm and reachable annulus. ${pose ? `Tip at ${pose.tip.map(v => v.toFixed(2)).join(', ')} metres.` : 'Target is unreachable.'}`}
      xLabel="base x (m)" yLabel="base y (m)" xTicks={ticks} yTicks={ticks} xDomain={[-1.3, 1.3]} yDomain={[-1.3, 1.3]} square>
      {(x, y) => <>
        <circle cx={x(0)} cy={y(0)} r={x(outer) - x(0)} fill={color.teal} fillOpacity="0.12" stroke={color.teal} strokeDasharray="3 3" />
        <circle cx={x(0)} cy={y(0)} r={x(inner) - x(0)} fill="var(--plot)" stroke={color.teal} strokeDasharray="3 3" />
        {pose && <>
          <polyline points={[[0, 0], pose.joint, pose.tip].map(([px, py]) => `${x(px)},${y(py)}`).join(' ')}
            fill="none" stroke={color.lime} strokeWidth="4" strokeLinejoin="round" />
          <circle cx={x(pose.joint[0])} cy={y(pose.joint[1])} r="4" stroke={color.lime} strokeWidth="2" fill="var(--plot)" />
          <circle cx={x(pose.tip[0])} cy={y(pose.tip[1])} r="4" fill={color.lime} />
          <line x1={x(pose.tip[0])} y1={y(pose.tip[1])}
            x2={x(pose.tip[0] + jacobian.matrix[0][0] / 4)} y2={y(pose.tip[1] + jacobian.matrix[1][0] / 4)}
            stroke={color.blue} strokeDasharray="3 2" strokeWidth="2" />
          <circle cx={x(pose.tip[0] + jacobian.matrix[0][0] / 4)} cy={y(pose.tip[1] + jacobian.matrix[1][0] / 4)} r="2" fill={color.blue} />
        </>}
        <circle cx={x(0)} cy={y(0)} r="4" fill={color.muted} />
        {targetMode && <path d={`M${x(targetX) - 6} ${y(targetY)}h12m-6 -6v12`} stroke={color.amber} strokeWidth="2" />}
      </>}
    </Axes>
    <Legend items={[[ 'Reachable positions', color.teal ], [ 'Arm links', color.lime ], [ 'Shoulder velocity vector', color.blue ],
      ...(targetMode ? [[ 'Target (+)', color.amber ]] : [])]} />
    <Metrics items={[
      [ 'Geometry', status ], [ 'Tool x, y', pose ? `(${pose.tip.map(v => v.toFixed(2)).join(', ')}) m` : '—' ],
      [ 'Tool heading', pose ? `${degrees(pose.heading).toFixed(1)}°` : '—' ],
      [ 'Jacobian determinant', jacobian ? `${jacobian.determinant.toFixed(3)} m²/rad²` : '—' ],
      [ 'Position Jacobian', jacobian ? (jacobian.singular ? 'Rank one (singular)' : 'Rank two') : '—' ],
    ]} />
    <p className="lab-caption">Links are 0.6 m and 0.4 m. Both joints rotate freely in the plane with no obstacles or heading requirement. The dashed vector spans 0.25 s at the instantaneous velocity for a +1 rad/s shoulder rate.</p>
  </>;
}
