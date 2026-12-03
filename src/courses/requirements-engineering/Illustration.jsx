import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Box({ x, y, width, lines, tone = 'accent' }) {
  const height = 58;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={5}
        fill={'var(--' + tone + '-soft)'} stroke={'var(--' + tone + ')'} strokeWidth="1.5" />
      <text x={x + width / 2} y={y + 24} textAnchor="middle" fill="var(--text)" fontSize="17" fontWeight="650">
        {lines[0]}
        <tspan x={x + width / 2} dy={21} fill="var(--muted)" fontSize="15" fontWeight="500">{lines[1]}</tspan>
      </text>
    </g>
  );
}

function DownArrow({ x, top, bottom, tone = 'accent' }) {
  return (
    <g stroke={'var(--' + tone + ')'} strokeWidth="2" fill="none">
      <path d={`M ${x} ${top} V ${bottom} m -5 -6 l 5 6 l 5 -6`} />
    </g>
  );
}

function BreakdownFigure() {
  const stages = [
    { x: 12, name: 'Ingest', budget: '≤ 0.4 s' },
    { x: 132, name: 'Transfer', budget: '≤ 0.6 s' },
    { x: 252, name: 'Render', budget: '≤ 0.8 s' },
    { x: 372, name: 'Reserve', budget: '0.2 s' },
  ];
  return (
    <StaticFigure title="A 2-second budget for one serial path"
      caption="The assigned stage maxima consume 1.8 seconds, leaving 0.2 seconds as system reserve. Responsibility follows the stage boundaries. Measure from input acceptance to the rendered update under the stated workload."
      viewBox="0 0 492 194">
      <Box x={98} y={12} width={296} lines={['OpenSky workspace', 'Acceptance to display ≤ 2.0 s']} />
      <path d="M 246 70 V 97 M 66 97 H 426" fill="none" stroke="var(--accent)" strokeWidth="2" />
      {stages.map(({ x, name, budget }) => (
        <g key={name}>
          <DownArrow x={x + 54} top={97} bottom={122} />
          <Box x={x} y={123} width={108} lines={[name, budget]} tone={name === 'Reserve' ? 'green' : 'accent'} />
        </g>
      ))}
    </StaticFigure>
  );
}

function TraceFigure() {
  return (
    <StaticFigure title="From the operator need to evidence"
      caption="Follow the arrows from OS-NEED-01 to the classifier and planned boundary check, or read backward from T-01 to recover the need. V-01 evaluates the intended-use task. The relation labels describe project trace links."
      viewBox="0 0 478 339">
      <Box x={20} y={11} width={208} lines={['OS-NEED-01', 'Judge freshness']} />
      <Box x={20} y={94} width={208} lines={['SYS-01', 'Show freshness']} />
      <Box x={20} y={177} width={208} lines={['SW-01', 'Classify age']} />
      <Box x={20} y={266} width={208} lines={['D-01', 'Classifier design']} />
      <Box x={254} y={94} width={204} lines={['V-01', 'Operator handoff']} tone="green" />
      <Box x={254} y={266} width={204} lines={['T-01', 'Boundary checks']} tone="green" />
      <DownArrow x={124} top={69} bottom={93} />
      <DownArrow x={124} top={152} bottom={176} />
      <DownArrow x={124} top={235} bottom={265} />
      <path d="M 228 40 H 356 V 93 m -5 -6 l 5 6 l 5 -6 M 228 206 H 356 V 265 m -5 -6 l 5 6 l 5 -6"
        fill="none" stroke="var(--green)" strokeWidth="2" />
      <g fill="var(--muted)" fontSize="15">
        <text x="137" y="86">motivates</text>
        <text x="137" y="169">derives</text>
        <text x="136" y="255">allocated to</text>
        <text x="278" y="62">evaluated by</text>
        <text x="267" y="231">checked by</text>
      </g>
    </StaticFigure>
  );
}

export default function Illustration({ lesson }) {
  if (lesson.id === 'req-decomposition-allocation-icds') return <BreakdownFigure />;
  if (lesson.id === 'req-bidirectional-traceability-rtm') return <TraceFigure />;
  return null;
}
