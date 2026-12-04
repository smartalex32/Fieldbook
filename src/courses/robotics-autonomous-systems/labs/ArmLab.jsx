import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { armJacobian, armLengths, armPose, degrees, inverseArm, radians } from './geometry.js';

const ticks = [-1, -0.5, 0, 0.5, 1];
const velocityPlotSeconds = 0.5;
const formatAngle = value => `${value}°`;
const formatMetres = value => `${value.toFixed(2)} m`;
const formatColumn = column => `(${column.map(value => (Math.abs(value) < 0.0005 ? 0 : value).toFixed(3)).join(', ')}) m/rad`;
const velocityColumns = [
  { label: 'Shoulder column', tone: color.blue, dash: '6 3', filled: true },
  { label: 'Elbow column', tone: color.amber, dash: '2 2', filled: false },
];

function VelocityArrow({ origin: [x, y], end: [endX, endY], tone, dash, filled }) {
  const length = Math.hypot(endX - x, endY - y);
  if (length < 1e-8) return <circle cx={x} cy={y} r="7" fill="none" stroke={tone} strokeDasharray={dash} />;

  const ux = (endX - x) / length;
  const uy = (endY - y) / length;
  const headLength = Math.min(6, length);
  const baseX = endX - headLength * ux;
  const baseY = endY - headLength * uy;
  const wing = headLength / 2;
  return <g stroke={tone} strokeWidth="1.6">
    <line x1={x} y1={y} x2={baseX} y2={baseY} strokeDasharray={dash} />
    <path d={`M${baseX - wing * uy},${baseY + wing * ux}L${endX},${endY}L${baseX + wing * uy},${baseY - wing * ux}${filled ? 'Z' : ''}`}
      fill={filled ? tone : 'none'} />
  </g>;
}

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
  const columns = jacobian && velocityColumns.map((style, index) => ({
    ...style,
    values: jacobian.matrix.map(row => row[index]),
  }));
  const rank = jacobian && (jacobian.singular ? 'Rank one (singular)' : 'Rank two');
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
    <Axes label={`Planar arm and reachable annulus. ${pose ? `Tip at ${pose.tip.map(v => v.toFixed(2)).join(', ')} metres. ${rank}. Both Jacobian columns are listed below the plot.` : 'Target is unreachable.'}`}
      xLabel="base x (m)" yLabel="base y (m)" xTicks={ticks} yTicks={ticks} xDomain={[-1.3, 1.3]} yDomain={[-1.3, 1.3]} square>
      {(x, y) => <>
        <circle cx={x(0)} cy={y(0)} r={x(outer) - x(0)} fill={color.teal} fillOpacity="0.12" stroke={color.teal} strokeDasharray="3 3" />
        <circle cx={x(0)} cy={y(0)} r={x(inner) - x(0)} fill="var(--plot)" stroke={color.teal} strokeDasharray="3 3" />
        {pose && <>
          <polyline points={[[0, 0], pose.joint, pose.tip].map(([px, py]) => `${x(px)},${y(py)}`).join(' ')}
            fill="none" stroke={color.lime} strokeWidth="4" strokeLinejoin="round" />
          <circle cx={x(pose.joint[0])} cy={y(pose.joint[1])} r="4" stroke={color.lime} strokeWidth="2" fill="var(--plot)" />
          <circle cx={x(pose.tip[0])} cy={y(pose.tip[1])} r="4" fill={color.lime} />
          {columns.map(({ label, values: [vx, vy], ...style }) => <VelocityArrow key={label} {...style}
            origin={[x(pose.tip[0]), y(pose.tip[1])]}
            end={[x(pose.tip[0] + vx * velocityPlotSeconds), y(pose.tip[1] + vy * velocityPlotSeconds)]} />)}
        </>}
        <circle cx={x(0)} cy={y(0)} r="4" fill={color.muted} />
        {targetMode && <path d={`M${x(targetX) - 6} ${y(targetY)}h12m-6 -6v12`} stroke={color.amber} strokeWidth="2" />}
      </>}
    </Axes>
    <Legend items={[[ 'Reachable positions', color.teal ], [ 'Arm links', color.lime ], [ 'Shoulder (long dash, filled head)', color.blue ],
      [ 'Elbow (short dash, open head)', color.amber ],
      ...(targetMode ? [[ 'Target (+)', color.amber ]] : [])]} />
    <Metrics items={[
      [ 'Geometry', status ], [ 'Tool x, y', pose ? `(${pose.tip.map(v => v.toFixed(2)).join(', ')}) m` : '—' ],
      [ 'Tool heading', pose ? `${degrees(pose.heading).toFixed(1)}°` : '—' ],
      [ 'Jacobian determinant', jacobian ? `${jacobian.determinant.toFixed(3)} m²/rad²` : '—' ],
      [ 'Position Jacobian', rank ?? '—' ],
      ...velocityColumns.map(({ label }, index) => [label, columns ? formatColumn(columns[index].values) : '—']),
    ]} />
    <p className="lab-caption">Links are 0.6 m and 0.4 m. Both joints rotate freely in the plane with no obstacles or heading requirement. Each arrow shows {velocityPlotSeconds} s times the current tip velocity from +1 rad/s at that joint alone. The rank counts independent instantaneous tip directions. Arrows on the same line give one direction, and a ring at the tip would mark a zero column.</p>
  </>;
}
