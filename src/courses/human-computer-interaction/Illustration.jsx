import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { forecastDeviation, forecastDots, forecastMean } from './labs/models.js';

const processFigures = {
  'ux-hcd-iso9241-myths': ['An iterative design cycle',
    'Revisit the context or requirement when evaluation changes what the team knows. Each panel names an OpenSky artifact that can change.',
    [['Context', 'Handoff evidence'], ['Requirement', 'Identify stale data'], ['Solution', 'Status and time'], ['Evaluation', 'Watch a handoff']]],
  'ux-design-systems-tokens': ['A role stays stable while theme values vary',
    'Bind the station badge to the stale text role. Each theme supplies a tested colour pair for that role.',
    [['Primitive', 'Palette value'], ['Semantic role', 'Stale text'], ['Component', 'Station status badge']]],
  'ux-wireframing-prototyping-figma': ['The prototype needs a recovery branch',
    'From overview, open station detail and enter a handoff. A failed submission preserves the station and note for correction in the same form.',
    [['Overview', 'Find North 07'], ['Station detail', 'Inspect freshness'], ['Handoff form', 'Save or correct']]],
  'ux-multimonitor-operator-consoles': ['Stations have a primary location on the workstation',
    'Keep station and age on the primary display. Investigation and reference screens repeat the station ID and time context without separating any chart from its legend.',
    [['Investigation', 'Map and trend'], ['Primary', 'Status and handoff'], ['Reference', 'Procedure and log']]],
  'ux-situation-awareness-endsley': ['Three judgements from one observation',
    'An age of 180 seconds supports a stale assessment under the exercise rule. If the outage persists, the operator will need alternate evidence before the next handoff.',
    [['Perceive', 'Age is 180 s'], ['Comprehend', 'Feed is stale'], ['Project', 'Handoff risk grows']]],
  'ux-design-critique-and-iteration': ['Trace the finding to a decision',
    'Version the reproduction, record which task it affects, then link the chosen change to a retest that can confirm whether it worked.',
    [['Finding', 'Focus obscured'], ['Decision', 'Move sticky panel'], ['Retest', 'Narrow keyboard flow']]],
};

function Process({ definition, connected = true, iterative = false }) {
  const [title, caption, steps] = definition;
  const span = 540 / steps.length;
  return <StaticFigure title={title} caption={caption} viewBox={iterative ? '0 0 560 159' : '0 0 560 132'}>
    {steps.map(([name, detail], index) => {
      const left = 10 + index * span;
      return <g key={name}>
        <rect x={left} y="27" width={span - 14} height="76" rx="6" fill="var(--panel)" stroke="var(--accent)" />
        <text x={left + 8} y="56" fontWeight="700" fontSize="14" fill="var(--text)">{name}</text>
        <text x={left + 8} y="79" fontSize="12" fill="var(--text)">{detail}</text>
        {connected && index < steps.length - 1 && <text x={left + span - 13} y="70" fontSize="13" fill="var(--accent)">→</text>}
      </g>;
    })}
    {iterative && <g fill="none" stroke="var(--accent)" strokeWidth="2">
      <path d="M475 104v24H62v-24m-5 6 5-6 5 6" />
      <text x="265" y="148" textAnchor="middle" fill="var(--text)" stroke="none" fontSize="13">Revise from evaluation evidence</text>
    </g>}
  </StaticFigure>;
}

function Search() {
  return <StaticFigure title="A unique shape versus a shape–shade conjunction"
    caption="Both panels contain a filled triangle. On the left it is the only triangle. On the right several outlined triangles and filled circles share one of its features. Compare how you scan the two sets.">
    {['Unique shape', 'Shape and shade'].map((label, panel) => <g transform={`translate(${panel * 280} 0)`} key={label}>
      <text x="34" y="30" fill="var(--text)" fontSize="17">{label}</text>
      {Array.from({ length: 12 }, (_, index) => {
        const x = 42 + (index % 4) * 52;
        const y = 65 + Math.floor(index / 4) * 42;
        const triangle = index === 9 || (panel === 1 && [1, 4, 7, 11].includes(index));
        const props = { fill: index === 9 || (panel === 1 && index % 3 === 0) ? 'var(--accent)' : 'none',
          stroke: 'var(--accent)', strokeWidth: 2.5 };
        return triangle ? <polygon key={index} points={`${x},${y - 11} ${x - 11},${y + 9} ${x + 11},${y + 9}`} {...props} />
          : <circle key={index} cx={x} cy={y} r="9" {...props} />;
      })}
    </g>)}
  </StaticFigure>;
}

function Tasks() {
  const leaves = ['Locate station', 'Check freshness', 'Record handoff'];
  return <StaticFigure title="Task decomposition with a conditional plan"
    caption="The goal branches into three linked tasks. Locate the station, then check freshness. If stale, record a handoff. If current, resume monitoring. If unknown, investigate and record the uncertainty.">
    <rect x="170" y="16" width="220" height="40" rx="5" fill="var(--panel)" stroke="var(--accent)" />
    <text x="280" y="42" textAnchor="middle" fill="var(--text)">Triage station freshness</text>
    <path d="M280 56 V86 H100 V111 M280 86 H460 V111 M280 86 V111" stroke="var(--accent)" fill="none" />
    {leaves.map((label, index) => <g key={label} transform={`translate(${100 + index * 180} 0)`}>
      <rect x="-78" y="111" width="156" height="48" rx="5" fill="var(--panel)" stroke="var(--accent)" />
      <text x="0" y="141" textAnchor="middle" fill="var(--text)">{label}</text>
    </g>)}
  </StaticFigure>;
}

function Trend() {
  return <StaticFigure title="Give a measurement gap visible space"
    caption="Connecting the observations through the outage implies knowledge about the missing period. Leave a gap between the last pre-outage point and the first post-outage point.">
    <path d="M45 32 V153 H530 M62 124 L130 108 L198 115 M362 83 L429 53 L500 68" fill="none" stroke="var(--accent)" strokeWidth="3" />
    <text x="278" y="72" textAnchor="middle" fill="var(--text)">Outage</text>
    <text x="43" y="22" fill="var(--text)">Wind (m/s)</text>
    <text x="527" y="177" textAnchor="end" fill="var(--text)">Time (UTC)</text>
  </StaticFigure>;
}

function Colormap() {
  const sequential = ['#00204c','#273d6b','#505777','#757579','#9c9374','#c8b765','#ffe945'];
  const mixed = ['#242779','#174cba','#168c9a','#4cbd76','#e6c32e','#d55628','#802b2f'];
  return <StaticFigure title="Ordering can be clearer in a lightness ramp"
    caption="Both schematic ramps progress from low on the left to high on the right. The changing hue in the second ramp accompanies a rise and fall in lightness, which can obscure the order. Labels remain necessary for reading values.">
    {[['Sequential lightness', sequential], ['Mixed lightness', mixed]].map(([label, samples], row) => <g key={label}>
      <text x="27" y={32 + row * 77} fill="var(--text)">{label}</text>
      {samples.map((fill, index) => <rect x={27 + 72 * index} y={42 + row * 77} width="72" height="39" fill={fill} key={fill} />)}
    </g>)}
    <text x="27" y="179" fill="var(--text)">Low</text>
    <text x="531" y="179" textAnchor="end" fill="var(--text)">High</text>
  </StaticFigure>;
}

function Forecast() {
  const position = value => 48 + (value - 4) * 29;
  const threshold = 15;
  const halfWidth = 1.645 * forecastDeviation;
  const lower = position(forecastMean - halfWidth);
  const upper = position(forecastMean + halfWidth);
  return <StaticFigure title="North 07 wind forecast in two views"
    caption="Both rows use the same wind-speed axis. The shaded interval covers the central 90%, from 7.1 to 16.9 m/s. Each of the 20 dots represents 5% of the forecast distribution. Three dots lie beyond the dashed 15 m/s threshold.">
    <text x="48" y="32" fill="var(--text)" fontSize="17">Central 90% interval</text>
    <rect x={lower} y="43" width={upper - lower} height="26" rx="3" fill="var(--accent)" fillOpacity=".28" />
    <path d="M48 56 H512 M48 148 H512" stroke="var(--chart-axis)" />
    <line x1={lower} x2={lower} y1="43" y2="69" stroke="var(--accent)" strokeWidth="2" />
    <line x1={upper} x2={upper} y1="43" y2="69" stroke="var(--accent)" strokeWidth="2" />
    <text x="48" y="116" fill="var(--text)" fontSize="17">20 possible readings</text>
    {forecastDots.map((value, index) => <circle key={value} cx={position(value)} cy={index % 2 === 0 ? 139 : 151} r="4.5" fill="var(--accent)" />)}
    <line x1={position(threshold)} x2={position(threshold)} y1="35" y2="158" stroke="var(--text)" strokeDasharray="4 4" />
    <text x={position(threshold) + 8} y="32" fill="var(--text)" fontSize="17">15 m/s limit</text>
    {[4, 8, 12, 16, 20].map(value => <text key={value} x={position(value)} y="177" textAnchor="middle" fill="var(--text)" fontSize="16">{value}</text>)}
    <text x="531" y="177" fill="var(--text)" fontSize="14">m/s</text>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  const definition = processFigures[lesson.id];
  if (definition) return <Process definition={definition} connected={lesson.id !== 'ux-multimonitor-operator-consoles'}
    iterative={lesson.id === 'ux-hcd-iso9241-myths'} />;
  switch (lesson.id) {
    case 'ux-perception-gestalt-attention': return <Search />;
    case 'ux-user-research-task-analysis': return <Tasks />;
    case 'ux-scientific-viz-marks-channels': return <Trend />;
    case 'ux-colormaps-perceptual-uniformity': return <Colormap />;
    case 'ux-uncertainty-visualization': return <Forecast />;
    default: return null;
  }
}
