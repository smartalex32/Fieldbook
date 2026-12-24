import React, { useState } from 'react';
import { armJacobian, armLengths, armPose, degrees, inverseArm, radians } from './geometry.js';
import {
  angleText, Arm, Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, PlotStage, pointText,
  samples, Segmented, Slider, StagePair, Target, tone, Turn,
} from './LabParts.jsx';

const outer = armLengths[0] + armLengths[1];
const inner = armLengths[0] - armLengths[1];
const velocitySeconds = 0.5;
const formatColumn = column => `(${column.map(value => (Math.abs(value) < 0.0005 ? 0 : value).toFixed(3)).join(', ')}) m/rad`;
const columnStyles = [
  { label: 'Shoulder column', color: tone.shoulder, dash: '6 3', filled: true },
  { label: 'Elbow column', color: tone.elbow, dash: '2 2', filled: false },
];

function VelocityArrow({ origin: [x, y], end: [endX, endY], color, dash, filled }) {
  const length = Math.hypot(endX - x, endY - y);
  if (length < 1e-8) return <circle cx={x} cy={y} r="9" fill="none" stroke={color} strokeWidth="2" strokeDasharray={dash} />;
  const [ux, uy] = [(endX - x) / length, (endY - y) / length];
  const head = Math.min(9, length);
  const [baseX, baseY] = [endX - head * ux, endY - head * uy];
  const wing = head / 2;
  return <g stroke={color} strokeWidth="2.6">
    <line x1={x} y1={y} x2={baseX} y2={baseY} strokeDasharray={dash} />
    <path d={`M${baseX - wing * uy},${baseY + wing * ux}L${endX},${endY}L${baseX + wing * uy},${baseY - wing * ux}${filled ? 'Z' : ''}`} fill={filled ? color : 'none'} />
  </g>;
}

function ArmView({ joints, target, columns, label }) {
  return <Drawing height={width => Math.min(width, 350)} maxWidth={440} label={label}>
    {(width, height) => {
      const s = Math.min(width, height) / 2 / 1.25;
      const [ox, oy] = [width / 2, height / 2];
      const at = ([x, y]) => [ox + x * s, oy - y * s];
      const pose = joints && armPose(joints);
      const [q1, q2] = joints ? joints.map(degrees) : [];
      return <>
        <circle cx={ox} cy={oy} r={outer * s} fill={tone.sensed} fillOpacity=".12" stroke={tone.sensed} strokeWidth="1.6" strokeDasharray="5 4" />
        <circle cx={ox} cy={oy} r={inner * s} fill={c.plot} stroke={tone.sensed} strokeWidth="1.6" strokeDasharray="5 4" />
        <path d={`M${ox - outer * s} ${oy}H${ox + outer * s}M${ox} ${oy - outer * s}V${oy + outer * s}`} stroke={tone.world} strokeWidth="1" strokeDasharray="2 4" />
        <Label x={width / 2 + 1.1 * s} y={oy + 18} size={13} tone={c.muted}>+x</Label>
        <Label x={ox + 16} y={oy - 1.07 * s} size={13} tone={c.muted}>+y</Label>
        {joints ? <>
          {Math.abs(q1) > 2 && <Turn cx={ox} cy={oy} r={0.32 * s} from={0} to={q1} color={tone.shoulder} />}
          <Arm ox={ox} oy={oy} s={s} q1={q1} q2={q2} width={9} />
          {Math.abs(q2) > 2 && <Turn cx={at(pose.joint)[0]} cy={at(pose.joint)[1]} r={0.2 * s} from={q1} to={q1 + q2} color={tone.elbow} />}
        </> : <circle cx={ox} cy={oy} r="6" fill={c.plot} stroke={c.ink} strokeWidth="2" />}
        {target && <Target x={at(target)[0]} y={at(target)[1]} color={joints ? tone.wanted : tone.fault} />}
        {columns?.map(({ label: name, values: [vx, vy], ...style }) => <VelocityArrow key={name} {...style} origin={at(pose.tip)}
          end={at([pose.tip[0] + vx * velocitySeconds, pose.tip[1] + vy * velocitySeconds])} />)}
      </>;
    }}
  </Drawing>;
}

/** Distance from the shoulder on one line: too close, reachable, too far. */
function ReachBand({ distance }) {
  return <Drawing height={170} maxWidth={440} label={`The target is ${inUnit('m')(distance)} from the shoulder. The arm reaches from 0.20 to 1.00 m.`}>
    {width => {
      const px = value => 14 + value * (width - 40) / 1.72;
      const ok = distance >= inner - 1e-9 && distance <= outer + 1e-9;
      return <>
        <path d={`M${px(0)} 92H${px(1.72)}`} stroke={tone.world} strokeWidth="2" />
        <rect x={px(inner)} y="74" width={px(outer) - px(inner)} height="36" fill={tone.sensed} fillOpacity=".22" stroke={tone.sensed} strokeWidth="2" />
        <Label x={px(0.6)} y={132} size={13} tone={tone.sensed}>reachable</Label>
        {[inner, outer].map(value => <Label key={value} x={px(value)} y={154} size={13} mono tone={c.muted}>{value.toFixed(1)}</Label>)}
        <line x1={px(distance)} x2={px(distance)} y1="46" y2="110" stroke={ok ? tone.wanted : tone.fault} strokeWidth="3" />
        <circle cx={px(distance)} cy="46" r="6" fill={ok ? tone.wanted : tone.fault} />
        <Label x={Math.max(44, Math.min(width - 44, px(distance)))} y={30} size={13} mono>{inUnit('m')(distance)}</Label>
      </>;
    }}
  </Drawing>;
}

const reachAt = elbow => Math.hypot(...armPose([0, radians(elbow)]).tip);
function ReachCurve({ elbow }) {
  return <Drawing height={250} maxWidth={440} label={`At elbow ${elbow} degrees the tip is ${inUnit('m')(reachAt(elbow))} from the shoulder.`}>
    {width => <FigurePlot x={40} y={34} w={width - 58} h={160} xDomain={[-180, 180]} yDomain={[0, 1]} xTicks={[-180, 0, 180]} yTicks={[0, 0.5, 1]}
      yLabel="Tip to shoulder (m)" xLabel="Elbow angle (°)">
      {(px, py) => <>
        <Curve points={samples(reachAt, -180, 180)} px={px} py={py} tone={tone.elbow} />
        <circle cx={px(elbow)} cy={py(reachAt(elbow))} r="7" fill={tone.body} stroke={c.plot} strokeWidth="2" />
      </>}
    </FigurePlot>}
  </Drawing>;
}

/** Each link's share of the tip position, laid end to end along x and then along y. */
function LinkSteps({ joints }) {
  const [q1, q2] = joints;
  const rows = [['Along x', Math.cos], ['Along y', Math.sin]].map(([name, part]) => [name, armLengths[0] * part(q1), armLengths[1] * part(q1 + q2)]);
  return <Drawing height={250} maxWidth={440} label={rows.map(([name, a, b]) => `${name}: link 1 gives ${inUnit('m')(a)}, link 2 gives ${inUnit('m')(b)}, total ${inUnit('m')(a + b)}`).join('. ')}>
    {width => {
      const px = value => width / 2 + value * (width / 2 - 16);
      return rows.map(([name, a, b], index) => {
        const y = 28 + index * 122;
        return <g key={name}>
          <Label x={8} y={y} anchor="start" size={13}>{name}</Label>
          <Label x={width - 8} y={y} anchor="end" size={13} mono>{inUnit('m')(a + b)}</Label>
          <path d={`M${px(0)} ${y + 10}V${y + 62}`} stroke={tone.world} strokeWidth="1.6" />
          <Label x={px(0)} y={y + 80} size={13} mono tone={c.muted}>0</Label>
          <Arrow x1={px(0)} y1={y + 24} x2={px(a)} y2={y + 24} color={tone.shoulder} width={5} head={11} />
          <Arrow x1={px(a)} y1={y + 42} x2={px(a + b)} y2={y + 42} color={tone.elbow} width={5} head={11} />
          <circle cx={px(a + b)} cy={y + 58} r="5" fill={tone.body} />
        </g>;
      });
    }}
  </Drawing>;
}

/** Every tip velocity available when the two joint rates together have size 1 rad/s. */
function VelocityShape({ matrix, singular }) {
  return <Drawing height={width => Math.min(width, 350)} maxWidth={440} label={singular ? 'The available tip velocities form a line.' : 'The available tip velocities form an ellipse.'}>
    {(width, height) => {
      const s = Math.min(width, height) / 2 / 1.25;
      const [ox, oy] = [width / 2, height / 2];
      const at = ([a, b]) => [ox + (matrix[0][0] * a + matrix[0][1] * b) * s, oy - (matrix[1][0] * a + matrix[1][1] * b) * s];
      const outline = Array.from({ length: 73 }, (_, index) => at([Math.cos(index * Math.PI / 36), Math.sin(index * Math.PI / 36)]));
      return <>
        <path d={`M${ox - 1.1 * s} ${oy}H${ox + 1.1 * s}M${ox} ${oy - 1.1 * s}V${oy + 1.1 * s}`} stroke={tone.world} strokeWidth="1" strokeDasharray="2 4" />
        <path d={'M' + outline.map(point => point.map(value => value.toFixed(1)).join(' ')).join('L') + 'Z'} fill={tone.sensed} fillOpacity=".2" stroke={singular ? tone.fault : tone.sensed} strokeWidth={singular ? 5 : 2.4} />
        <Arrow x1={ox} y1={oy} x2={at([1, 0])[0]} y2={at([1, 0])[1]} color={tone.shoulder} width={2.8} />
        <Arrow x1={ox} y1={oy} x2={at([0, 1])[0]} y2={at([0, 1])[1]} color={tone.elbow} width={2.8} dashed="3 3" />
        <circle cx={ox} cy={oy} r="5" fill={c.ink} />
        <Label x={width - 8} y={height - 10} anchor="end" size={13} tone={c.muted}>x speed →</Label>
        <Label x={8} y={18} anchor="start" size={13} tone={c.muted}>↑ y speed</Label>
      </>;
    }}
  </Drawing>;
}

const captions = {
  joints: 'Turn one joint at a time. The shoulder swings the whole arm and leaves the tip distance unchanged. Only the elbow changes how far the tip is from the shoulder.',
  forward: 'The second picture lays the two link displacements end to end, first along x and then along y. Where the second arrow ends is the tip position.',
  target: 'Move the target. Inside the shaded ring there are two elbow positions, and on its edge there is one. Outside it the arm disappears because no joint angles work.',
  velocity: `Each arrow on the arm shows where the tip would be after ${velocitySeconds} s at its starting speed, with that joint alone turning at 1 rad/s. A ring marks a joint that cannot start the tip moving. The filled shape holds every tip velocity the two joints can combine to give.`,
};

export default function ArmLab({ mode = 'joints', shoulder = 25, elbow = 65 }) {
  const [q1, setQ1] = useState(shoulder);
  const [q2, setQ2] = useState(elbow);
  const [targetX, setTargetX] = useState(0.4);
  const [targetY, setTargetY] = useState(0.6);
  const [branch, setBranch] = useState(1);
  const targeting = mode === 'target';
  const inverse = targeting ? inverseArm([targetX, targetY]) : null;
  const joints = targeting ? (inverse.solutions[branch] ?? inverse.solutions[0]) : [radians(q1), radians(q2)];
  const pose = joints ? armPose(joints) : null;
  const jacobian = mode === 'velocity' ? armJacobian(joints) : null;
  const columns = jacobian && columnStyles.map((style, index) => ({ ...style, values: jacobian.matrix.map(row => row[index]) }));
  const rank = jacobian && (jacobian.singular ? 'Rank one (singular)' : 'Rank two');
  const distance = targeting ? Math.hypot(targetX, targetY) : Math.hypot(...pose.tip);
  const found = targeting && { reachable: 'Two elbow positions', boundary: 'One, at the edge', unreachable: 'Out of reach' }[inverse.status];
  const badge = targeting ? [found, joints ? 'success' : 'danger']
    : mode === 'velocity' ? [jacobian.singular ? 'one direction only' : 'two directions', jacobian.singular ? 'danger' : 'success'] : [];
  const label = `Planar arm and reachable ring. ${pose ? `Tip at ${pointText(pose.tip)}.` : 'The target is out of reach.'}${rank ? ` ${rank}.` : ''}`;

  return <Lab caption={captions[mode]}>
    <StagePair>
      <PlotStage formula="the arm" status={badge[0]} tone={badge[1]}>
        <ArmView joints={joints} target={targeting ? [targetX, targetY] : null} columns={columns} label={label} />
      </PlotStage>
      {mode === 'joints' && <PlotStage formula="how far the tip is"><ReachCurve elbow={q2} /></PlotStage>}
      {mode === 'forward' && <PlotStage formula="add the two links"><LinkSteps joints={joints} /></PlotStage>}
      {targeting && <PlotStage formula="test the distance"><ReachBand distance={distance} /></PlotStage>}
      {mode === 'velocity' && <PlotStage formula="speeds the tip can start with"><VelocityShape {...jacobian} /></PlotStage>}
    </StagePair>
    <Legend items={mode === 'velocity' ? [['Shoulder alone', tone.shoulder], ['Elbow alone', tone.elbow, 'dashed'], ['All combinations', tone.sensed, 'band']]
      : [['Reachable', tone.sensed, 'band'], ['Shoulder angle', tone.shoulder], ['Elbow angle', tone.elbow], ...(targeting ? [['Target', tone.wanted]] : [])]} />
    {targeting ? <>
      <ControlGroup title="Target">
        <Slider name="Target x" value={targetX} min={-1.1} max={1.1} step={0.05} onChange={setTargetX} format={inUnit('m')} />
        <Slider name="Target y" value={targetY} min={-1.1} max={1.1} step={0.05} onChange={setTargetY} format={inUnit('m')} />
      </ControlGroup>
      <Segmented label="Elbow bends" value={branch} onChange={setBranch} options={[[1, 'Clockwise (−)'], [0, 'Anticlockwise (+)']]} />
    </> : <ControlGroup title="Joint angles">
      <Slider name="Shoulder angle" value={q1} min={-180} max={180} onChange={setQ1} format={angleText} />
      <Slider name="Elbow angle" value={q2} min={-180} max={180} onChange={setQ2} format={angleText} />
    </ControlGroup>}
    <Metrics items={[
      ...(targeting ? [['Solutions', found], ['Shoulder, elbow', joints ? joints.map(angle => angleText(Number(degrees(angle).toFixed(1)))).join(', ') : 'none']] : []),
      ...(mode === 'velocity' ? [] : [['Tip x, y', pose ? pointText(pose.tip) : 'none']]),
      [targeting ? 'Target to shoulder' : 'Tip to shoulder', inUnit('m')(distance)],
      ...(pose && mode !== 'velocity' ? [['Tool heading', angleText(Number(degrees(pose.heading).toFixed(1)))]] : []),
      ...(jacobian ? [['Position Jacobian', rank], ['Jacobian determinant', `${jacobian.determinant.toFixed(3)} m²/rad²`],
        ...columns.map(({ label: name, values }) => [name, formatColumn(values)])] : []),
    ]} />
  </Lab>;
}
