import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--chart-primary, var(--accent))';
const secondary = 'var(--chart-secondary, var(--green))';
const warning = 'var(--chart-warning, var(--warm))';
const muted = 'var(--muted)';
const ink = 'var(--text)';

function Box({ x, y, width, text, tone = muted }) {
  return <g>
    <rect x={x} y={y} width={width} height="34" rx="5" strokeWidth="1.5" stroke={tone} fill="var(--plot)" />
    <text x={x + width / 2} y={y + 21} fill={ink} fontSize="13" textAnchor="middle">{text}</text>
  </g>;
}

const lines = (path, tone = muted, dash) =>
  <path d={path} fill="none" stroke={tone} strokeWidth="1.9" strokeDasharray={dash} strokeLinejoin="round" />;

function Architecture() {
  return <StaticFigure title="Feedback and command authority"
    caption="The sensor and state estimator feed the planner or controller. A supervisor can inhibit the command upstream of the motor. Actual motion closes the sensor loop."
    viewBox="0 0 460 175">
    <Box x={16} y={29} width={92} text="Sensor" tone={secondary} />
    <Box x={127} y={29} width={90} text="Estimator" tone={secondary} />
    <Box x={236} y={29} width={89} text="Planner" />
    <Box x={343} y={29} width={101} text="Controller" tone={primary} />
    <Box x={229} y={115} width={96} text="Supervisor" tone={warning} />
    <Box x={343} y={115} width={101} text="Actuator" tone={primary} />
    {lines('M108 46h19m-5 -4 5 4-5 4M217 46h19m-5 -4 5 4-5 4M325 46h18m-5 -4 5 4-5 4', secondary)}
    {lines('M395 63v52m-4 -6 4 6 4 -6', primary)}
    {lines('M325 131h9V87h61m-6 -4 6 4-6 4', warning, '4 3')}
    {lines('M394 149v14H60V63m-4 6 4-6 4 6', secondary, '4 3')}
    <text x="85" y="154" fill={muted} fontSize="13">Physical response</text>
  </StaticFigure>;
}

function Drive() {
  return <StaticFigure title="Differential-drive axle and body convention"
    caption="The two wheels roll along body +x. In the no-slip model the axle midpoint has no body-y velocity. A faster right wheel turns the rover towards +y."
    viewBox="0 0 460 172">
    {lines('M90 101H370', muted, '5 4')}
    <rect x="153" y="62" width="150" height="60" rx="15" fill={secondary} fillOpacity="0.12" stroke={secondary} />
    <rect x="135" y="77" width="26" height="49" rx="4" fill={muted} />
    <rect x="295" y="77" width="26" height="49" rx="4" fill={muted} />
    <circle cx="228" cy="101" r="5" fill={primary} />
    {lines('M228 101V30m-4 6 4-6 4 6M228 101h-48m6 -4-6 4 6 4', primary)}
    {lines('M148 134v16h160v-16', muted)}
    <g fill={ink} fontSize="14" textAnchor="middle">
      <text x="102" y="85">Left wheel</text><text x="357" y="85">Right wheel</text>
      <text x="228" y="23">+x forward</text><text x="196" y="93">+y</text><text x="228" y="165">track b</text>
    </g>
  </StaticFigure>;
}

function PoseGraph() {
  const poses = [[69, 110, 'Start'], [146, 48, 'Pose 1'], [298, 47, 'Pose 2'], [381, 112, 'Revisit']];
  return <StaticFigure title="Odometry edges and a loop closure"
    caption="Solid edges link successive poses. The dashed closure edge constrains two separated visits with overlapping observations. The diagram shows graph connectivity, not physical distances."
    viewBox="0 0 450 150">
    {lines('M69 110 146 48 298 47 381 112', primary)}
    {lines('M69 110Q224 17 381 112', warning, '6 5')}
    <text x="221" y="102" textAnchor="middle" fontSize="14" fill={warning}>Closure constraint</text>
    {poses.map(([x, y, label]) => <g key={label}>
      <circle cx={x} cy={y} r="8" stroke={secondary} strokeWidth="2.5" fill="var(--plot)" />
      <text x={x} y={y + (y > 80 ? 25 : -14)} textAnchor="middle" fontSize="14" fill={ink}>{label}</text>
    </g>)}
  </StaticFigure>;
}

function Behaviour() {
  return <StaticFigure title="Sample sequence with a hold fallback"
    caption="The sequence checks pose and base motion before sampling. A reactive implementation that loses a guard halts its running action and reports failure to the fallback."
    viewBox="0 0 460 165">
    {lines('M225 49v16H149v10M225 65h142v10M149 109v12H66v8M149 121h37v8M186 121h117v8', muted)}
    <Box x={172} y={15} width={106} text="Fallback" tone={warning} />
    <Box x={91} y={75} width={116} text="Sequence" tone={primary} />
    <Box x={312} y={75} width={110} text="Enter hold" tone={warning} />
    <Box x={16} y={129} width={100} text="Fresh pose" tone={secondary} />
    <Box x={130} y={129} width={112} text="Base stopped" tone={secondary} />
    <Box x={256} y={129} width={94} text="Sample" tone={primary} />
  </StaticFigure>;
}

function FaultResponse() {
  return <StaticFigure title="Hold and deliberate restart"
    caption="Fault detection inhibits motion. A separate authorised restart depends on fresh inputs and readiness, and preserves the fault record."
    viewBox="0 0 460 155">
    <Box x={16} y={30} width={120} text="Fault detected" tone={warning} />
    <Box x={169} y={30} width={120} text="Motion inhibited" tone={warning} />
    <Box x={322} y={30} width={121} text="Hold indicated" tone={secondary} />
    <Box x={62} y={105} width={144} text="Authorised resume" tone={primary} />
    <Box x={253} y={105} width={146} text="Readiness rechecked" tone={secondary} />
    {lines('M136 47h33m-5 -4 5 4-5 4M289 47h33m-5 -4 5 4-5 4M380 64v23h-54v18m-4 -5 4 5 4 -5M253 122h-47m5 -4-5 4 5 4', muted)}
  </StaticFigure>;
}

function ArmLinks() {
  return <StaticFigure title="Two links and a tool"
    caption="The shoulder joint turns the first link relative to the base. The elbow joint turns the second link relative to the first. The tool travels with the outer end."
    viewBox="0 0 360 181">
    <path d="M34 155H99L90 139H43Z" fill="var(--surface-muted)" stroke={muted} strokeWidth="2" />
    <path d="M67 138L144 54" stroke={primary} strokeWidth="9" strokeLinecap="round" />
    <path d="M144 54L265 87" stroke={secondary} strokeWidth="9" strokeLinecap="round" />
    <path d="m266 87 14 4m0 0 7-8 13 4m-20 4 2 10 13 4" fill="none" stroke={ink} strokeWidth="3" />
    <g fill="var(--plot)" stroke={ink} strokeWidth="2">
      <circle cx="67" cy="138" r="7" /><circle cx="144" cy="54" r="7" />
    </g>
    <g fill={ink} fontSize="15">
      <text x="45" y="176">Base</text><text x="84" y="145">Shoulder</text>
      <text x="105" y="37">Elbow</text><text x="24" y="93">Link 1</text>
      <text x="189" y="56">Link 2</text><text x="299" y="83">Tool</text>
    </g>
  </StaticFigure>;
}

const figures = {
  'a-robot-arm-as-a-chain': ArmLinks,
  'robot-architecture': Architecture,
  locomotion: Drive,
  'wheel-odometry': Drive,
  slam: PoseGraph,
  'mission-behaviour': Behaviour,
  'shared-space-safety': FaultResponse,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
