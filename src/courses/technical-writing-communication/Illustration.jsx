import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import EvidenceLedger from './EvidenceLedger.jsx';
import { deadline, runs, timingBound } from './content/parkline.js';

function FlowBox({ x, y, width, lines }) {
  return <g>
    <rect x={x} y={y} width={width} height="52" rx="7" fill="var(--surface)" stroke="var(--line-strong)" />
    <text x={x + width / 2} y={y + 20} textAnchor="middle" fill="var(--text)" fontSize="16">
      {lines.map((line, index) => <tspan key={line} x={x + width / 2} dy={index === 0 ? 0 : 19}>{line}</tspan>)}
    </text>
  </g>;
}

function SystemPath() {
  return <StaticFigure title="A reading leaves the gateway and an acknowledgement returns"
    caption="The station supplies a reading ID to the gateway. The candidate holds the reading locally and sends it to the dashboard service. The dashboard records and returns a matching acknowledgement, which lets the gateway remove the local copy."
    viewBox="0 0 500 168">
    <FlowBox x={9} y={42} width={88} lines={['Station', 'sensor']} />
    <FlowBox x={132} y={42} width={125} lines={['Gateway', 'Local queue']} />
    <FlowBox x={375} y={42} width={116} lines={['Dashboard', 'service']} />
    <path d="M98 68h30m-7-5 7 5-7 5M258 68h113m-7-5 7 5-7 5"
      stroke="var(--chart-primary)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    <text x="315" y="53" textAnchor="middle" fontSize="16" fill="var(--text)">Reading ID</text>
    <path d="M433 96v34H200v-30m-5 7 5-7 5 7" stroke="var(--chart-secondary)" strokeWidth="2.5"
      strokeLinecap="round" strokeDasharray="6 3" fill="none" />
    <text x="315" y="153" textAnchor="middle" fontSize="16" fill="var(--text)">Matching acknowledgement</text>
  </StaticFigure>;
}

function TimingBoundary() {
  return <>
    <StaticFigure title="The timing interval stops at the service log"
      caption="Start timing when the gateway logs link restoration. The gateway sends the reading during the interval. Stop for that ID when the dashboard service logs its acknowledgement. Screen rendering occurs outside the measured interval."
      viewBox="0 0 500 165">
      <FlowBox x={10} y={38} width={108} lines={['Log link', 'restoration']} />
      <FlowBox x={135} y={38} width={106} lines={['Gateway', 'sends ID']} />
      <FlowBox x={258} y={38} width={114} lines={['Service', 'logs ack']} />
      <FlowBox x={389} y={38} width={101} lines={['Screen', 'renders']} />
      <path d="M119 64h13m-5-4 5 4-5 4m115-4h13m-5-4 5 4-5 4m119-4h13m-5-4 5 4-5 4"
        stroke="var(--text)" strokeWidth="1.5" fill="none" />
      <path d="M64 97v23h251V97" stroke="var(--chart-primary)" strokeWidth="2.5" fill="none" />
      <text x="189" y="143" textAnchor="middle" fill="var(--text)" fontSize="16">Elapsed time for each ID (s)</text>
      <text x="64" y="26" textAnchor="middle" fill="var(--text)" fontSize="16">Start</text>
      <text x="315" y="26" textAnchor="middle" fill="var(--text)" fontSize="16">Stop</text>
    </StaticFigure>
    <EvidenceLedger runs={Object.values(runs)} />
  </>;
}

function DeadlineIntervals() {
  const x = seconds => 108 + (seconds - 13) * 34;
  const times = [runs.normal.elapsed[3], runs.busy.elapsed[2], runs.baseline.elapsed[2]];
  return <StaticFigure title="A timing interval can cross the deadline"
    caption="With a ±1 s error bound, Q1 ID 44 at 15 s spans 14–16 s and is confirmed timely. Q2 ID 43 at 20 s spans 19–21 s and is unresolved. B1 ID 43 at 22 s spans 21–23 s and is definitely late. In the graph the dashed line marks the inclusive 20 s deadline."
    viewBox="0 0 500 211">
    <path d={`M${x(deadline)} 31V167`} stroke="var(--chart-primary)" strokeWidth="2" strokeDasharray="5 4" />
    <text x={x(deadline)} y="22" textAnchor="middle" fill="var(--text)" fontSize="16">{deadline} s limit</text>
    {times.map((time, index) => {
      const y = 54 + index * 43;
      const start = x(time - timingBound);
      const end = x(time + timingBound);
      return <g key={time}>
        <text x="11" y={y + 6} fill="var(--text)" fontSize="16">{['Q1 · ID 44', 'Q2 · ID 43', 'B1 · ID 43'][index]}</text>
        <path d={`M${start} ${y}H${end}m0-7v14M${start} ${y - 7}v14`}
          stroke="var(--chart-secondary)" strokeWidth="2.5" />
        <circle cx={x(time)} cy={y} r="4" fill="var(--text)" />
      </g>;
    })}
    <path d={`M${x(13)} 160H${x(24)}`} stroke="var(--line-strong)" strokeWidth="1.5" />
    {[14, 16, 18, 20, 22, 24].map(tick => <g key={tick}>
      <path d={`M${x(tick)} 160v6`} stroke="var(--text)" />
      <text x={x(tick)} y="183" textAnchor="middle" fill="var(--text)" fontSize="15">{tick}</text>
    </g>)}
    <text x="295" y="204" textAnchor="middle" fill="var(--text)" fontSize="16">Elapsed time (s)</text>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  if (lesson.id === 'design-docs') return <SystemPath />;
  if (lesson.id === 'evidence-diagrams') return <TimingBoundary />;
  if (lesson.id === 'reports-and-uncertainty') return <DeadlineIntervals />;
  return null;
}
