import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--chart-primary)';
const secondary = 'var(--chart-secondary)';
const ink = 'var(--text)';
const muted = 'var(--muted)';

function Sequence({ rows }) {
  return rows.map((row, index) => {
    const y = 40 + index * 86;
    const step = 520 / row.length;
    return <g key={index}>
      {row.map((label, column) => {
        const x = 20 + column * step;
        return <g key={label}>
          <rect x={x} y={y} width={step - 18} height="47" rx="4" fill="var(--panel)"
            stroke={index === 0 ? primary : secondary} strokeWidth="2" />
          <text x={x + (step - 18) / 2} y={y + 30} textAnchor="middle" fill={ink} fontSize="18">{label}</text>
          {column < row.length - 1 && <path d={`M${x + step - 16} ${y + 24}h12m-5 -5l5 5-5 5`}
            fill="none" stroke={muted} strokeWidth="2" />}
        </g>;
      })}
    </g>;
  });
}

function Timeline({ lanes, total, ticks }) {
  const x = time => 82 + 440 * time / total;

  return <>
    {lanes.map(({ name, segments }, index) => {
      const y = 25 + index * 46;
      return <g key={name}>
        <text x="73" y={y + 22} textAnchor="end" fill={ink} fontSize="16">{name}</text>
        {segments.map(([start, end, label, wait]) => <g key={start}>
          <rect x={x(start)} width={x(end) - x(start)} y={y} height="34"
            stroke={wait ? secondary : primary} fill="var(--panel)" strokeWidth="2" />
          <text x={(x(start) + x(end)) / 2} y={y + 22} textAnchor="middle" fill={ink} fontSize="16">{label}</text>
        </g>)}
      </g>;
    })}
    <path d={`M${x(0)} 168H${x(total)}`} stroke={muted} strokeWidth="2" />
    {ticks.map(time => <g key={time}>
      <path d={`M${x(time)} 163v10`} stroke={muted} strokeWidth="2" />
      <text x={x(time)} y="191" fill={ink} textAnchor="middle" fontSize="16">{time}</text>
    </g>)}
    <text x="545" y="191" fill={muted} fontSize="15">ms</text>
  </>;
}

const figures = {
  'performance-contracts': {
    title: 'Seven steps from requirement to verified change',
    caption: 'Read the top row first, then the bottom row. After checking correctness, return to the requirement to decide whether the result meets the original contract.',
    diagram: <>
      <Sequence rows={[[ 'Requirement', 'Baseline', 'Diagnosis', 'Hypothesis' ], [ 'Change', 'Result', 'Correctness' ]]} />
      <path d="M473 89v16H99v15m-5-5 5 5 5-5" fill="none" stroke={muted} strokeWidth="2" />
      <path d="M452 177v22H10V64h7m-4-4 4 4-4 4" fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="5 4" />
      <text x="280" y="221" textAnchor="middle" fill={ink} fontSize="16">Judge against the original requirement</text>
    </>,
  },
  'latency-throughput-utilisation': {
    title: 'One thread’s CPU and wall time',
    caption: 'The two CPU intervals total 50 ms. Including the 50 ms wait gives 100 ms of elapsed time.',
    diagram: <Timeline total={100} ticks={[0, 30, 80, 100]}
      lanes={[{ name: 'Thread', segments: [[0, 30, 'CPU'], [30, 80, 'Waiting', true], [80, 100, 'CPU']] }]} />,
  },
  'disk-and-network-io': {
    title: 'I/O completion boundaries',
    caption: 'A file response can come from the page cache. A durable write reaches the required sync boundary. A network response can involve peer processing after data leave the local socket.',
    diagram: <Sequence rows={[[ 'File call', 'Page cache', 'Storage' ], [ 'Network call', 'Local socket', 'Peer service' ]]} />,
  },
  'blocking-and-async': {
    title: 'Overlapping two independent waits',
    caption: 'Serial dispatch and waiting take 12 ms. With async dispatch and overlapping waits the second operation finishes at 7 ms. D marks a 1 ms dispatch.',
    diagram: <Timeline total={12} ticks={[0, 1, 2, 6, 7, 12]} lanes={[
      { name: 'Serial', segments: [[0, 1, 'D'], [1, 6, 'A wait', true], [6, 7, 'D'], [7, 12, 'B wait', true]] },
      { name: 'Async A', segments: [[0, 1, 'D'], [1, 6, 'A wait', true]] },
      { name: 'Async B', segments: [[1, 2, 'D'], [2, 7, 'B wait', true]] },
    ]} />,
  },
  'locks-and-pools': {
    title: 'Four workers and one exclusive region',
    caption: 'Four workers may submit at once, while the lock admits one owner at a time. Increasing worker count cannot widen the exclusive region.',
    diagram: <Sequence rows={[[ '4 workers', 'Lock queue', '1 owner' ], [ 'Release', 'Next worker enters' ]]} />,
  },
  'database-query-plans': {
    title: 'Full scan and indexed range',
    caption: 'A full scan inspects table candidates and may need a sort. A selective index range visits matching keys in order. Fetch other requested columns from the table when needed.',
    diagram: <Sequence rows={[[ 'Full scan', 'Test every row', 'Sort if needed' ], [ 'Index lookup', 'Matching keys', 'Fetch values' ]]} />,
  },
  'startup-and-warmup': {
    title: 'Boundaries in a new process',
    caption: 'Record launch to readiness and launch to first success separately. Use a separate interval to measure warmed requests.',
    diagram: <Sequence rows={[[ 'Launch', 'Ready', 'First success', 'Warm trials' ]]} />,
  },
  'browser-rendering-and-vitals': {
    title: 'Three phases of an interaction',
    caption: 'Input delay, processing and presentation delay total 90 ms in this example. A React render is only one possible part of the work.',
    diagram: <Timeline total={90} ticks={[0, 40, 70, 90]} lanes={[{
      name: 'Input', segments: [[0, 40, 'Input delay', true], [40, 70, 'Processing'], [70, 90, 'Present', true]],
    }]} />,
  },
  'load-and-capacity': {
    title: 'The SLO can bind before throughput flattens',
    caption: 'At 80, 100 and 120 offered requests/s, goodput is 80, 99.5 and 109/s. The third load point fails the p95 and error budgets even though it completes more successful work.',
    diagram: <>
      <path d="M78 30v120h430" fill="none" stroke={muted} strokeWidth="2" />
      <text x="78" y="23" fill={ink} fontSize="17">Goodput (requests/s)</text>
      <text x="290" y="207" fill={ink} fontSize="17" textAnchor="middle">Offered requests/s</text>
      <polyline points="144,126 282,76 420,52" fill="none" stroke={primary} strokeWidth="3" />
      <circle cx="144" cy="126" r="5" fill={secondary} />
      <circle cx="282" cy="76" r="5" fill={secondary} />
      <path d="M414 46l12 12m-12 0 12-12" stroke={primary} strokeWidth="3" />
      <g fill={ink} fontSize="16" textAnchor="middle">
        <text x="144" y="173">80</text><text x="282" y="173">100</text><text x="420" y="173">120</text>
        <text x="420" y="31">SLO fails</text><text x="275" y="59">99.5</text>
        <text x="144" y="108">80</text><text x="457" y="57">109</text>
      </g>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  return <StaticFigure title={figure.title} caption={figure.caption} viewBox="0 0 570 234">{figure.diagram}</StaticFigure>;
}
