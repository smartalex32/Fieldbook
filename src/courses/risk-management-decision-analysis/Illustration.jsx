import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Box({ x, y, width, lines }) {
  return <g>
    <rect x={x} y={y} width={width} height="37" rx="4" fill="var(--surface)" stroke="var(--chart-axis)" />
    <text x={x + width / 2} y={y + (lines.length > 1 ? 15 : 23)} textAnchor="middle">
      {lines.map((line, index) => <tspan key={line} x={x + width / 2} dy={index === 0 ? 0 : 14}>{line}</tspan>)}
    </text>
  </g>;
}

function Chain({ title, caption, stages }) {
  return <StaticFigure title={title} caption={caption} viewBox="0 0 360 104">
    <g fill="var(--text)" fontSize="14">
      {stages.map(([label, ...lines], i) => <g key={lines[0]}>
        <text x={60 + 120 * i} y="25" textAnchor="middle" fontWeight="700">{label}</text>
        <Box x={9 + 120 * i} y={35} width={102} lines={lines} />
        {i < stages.length - 1 && <path d={`M${112 + 120 * i} 54h15m-5-4 5 4-5 4`} stroke="var(--text)" fill="none" />}
      </g>)}
    </g>
  </StaticFigure>;
}

function SamplingDiagram() {
  return <StaticFigure title="A uniform draw becomes a loss"
    caption="The first 75% of the unit interval maps to 0 h, the next 20% to 4 h and the last 5% to 12 h. A draw of 0.80 lands in the 4 h interval."
    viewBox="0 0 360 123">
    <g stroke="var(--text)" fill="none" strokeWidth="1.5">
      <path d="M24 75H336M24 69v12m234-12v12m62.4-12v12m15.6-12v12M258 61V46h-18m80.4 15V32h-15.6m23.4 29V18H312" />
      <circle cx="273.6" cy="75" r="3" fill="var(--chart-primary)" />
    </g>
    <g fill="var(--text)" fontSize="14">
      <text x="141" y="58" textAnchor="middle">0 h</text>
      <text x="299" y="36" textAnchor="end">4 h</text>
      <text x="306" y="22" textAnchor="end">12 h</text>
      <text x="24" y="101" textAnchor="middle">0</text>
      <text x="258" y="101" textAnchor="end">0.75</text>
      <text x="314" y="101" textAnchor="end">0.95</text>
      <text x="336" y="101" textAnchor="middle">1</text>
      <text x="24" y="117">Uniform draw</text>
    </g>
  </StaticFigure>;
}

function FaultDiagram() {
  return <StaticFigure title="Two paths to loss of circulation"
    caption="Either pump supplies the required flow alone, with immediate switchover. A shared supply loss stops both pumps. The split-feed scenario assumes that this loss is one quarter as likely as under the baseline. With the feed intact, each local failure lasts for the rest of the shift. A second local failure in the same shift leaves both pumps unavailable. Either path invalidates the run."
    viewBox="0 0 360 230">
    <g fill="var(--text)" fontSize="13">
      <path d="M180 48v57H84v23m96-23h86v23m0 37v16m-76 0h140m-140 0v11m76-11v11m64-11v11"
        fill="none" stroke="var(--chart-axis)" strokeWidth="2" />
      <Box x={95} y={11} width={170} lines={['Loss of circulation']} />
      <Box x={157} y={57} width={46} lines={['OR']} />
      <Box x={24} y={128} width={120} lines={['Shared supply loss', 'stops both']} />
      <Box x={238} y={128} width={56} lines={['AND']} />
      <text x="190" y="209" textAnchor="middle">Feed intact</text>
      <text x="266" y="209" textAnchor="middle">Local A<tspan x="266" dy="14">no repair</tspan></text>
      <text x="330" y="209" textAnchor="middle">Local B<tspan x="330" dy="14">no repair</tspan></text>
    </g>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  switch (lesson.id) {
    case 'frame-a-risk-decision':
      return <Chain title="Connect a condition to an objective"
        caption="High circulation demand can contribute to loss of flow. If a run is invalidated, the lost bench time matters to the service objective."
        stages={[[ 'Condition', 'High load' ], [ 'Event', 'Loss of flow' ], [ 'Consequence', 'Run invalidated' ]]} />;
    case 'structure-a-decision':
      return <Chain title="Information can precede a second choice"
        caption="The contingent policy first chooses to inspect, observes the load and then chooses a setup. A setup chosen earlier cannot depend on that observation."
        stages={[[ 'Decision', 'Inspect first?' ], [ 'Chance', 'Observe load' ], [ 'Decision', 'Select setup' ]]} />;
    case 'prepare-a-sampling-model':
      return <SamplingDiagram />;
    case 'fault-trees-and-common-causes':
      return <FaultDiagram />;
    default:
      return null;
  }
}
