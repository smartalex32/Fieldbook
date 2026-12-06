import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const muted = 'var(--muted)';
const accent = 'var(--chart-primary, var(--accent))';
const secondary = 'var(--chart-secondary, var(--green))';

function Flow({ labels }) {
  return labels.map((label, index) => {
    const x = 8 + index * 136;
    return <g key={label}>
      <rect x={x} y="18" width="116" height="41" rx="5" fill="var(--panel)"
        stroke={index % 2 === 0 ? accent : secondary} strokeWidth="2" />
      <text x={x + 58} y="44" textAnchor="middle" fill={ink} fontSize="17">{label}</text>
      {index < labels.length - 1 && <path d={`M${x + 118} 38h15m-5-5 5 5-5 5`} fill="none" stroke={muted} strokeWidth="2" />}
    </g>;
  });
}

const figures = {
  'observe-a-service': {
    title: 'A rendered reading crosses four boundaries',
    caption: 'A browser journey can verify appearance and freshness. Internal measurements distinguish edge admission, application handling and source delays.',
    diagram: <>
      <Flow labels={['Browser', 'Edge', 'Reading API', 'Data sources']} />
      <path d="M65 69v25h409V69" fill="none" stroke={accent} strokeWidth="2" />
      <text x="270" y="122" fill={ink} textAnchor="middle" fontSize="17">End-to-end evidence</text>
    </>,
  },
  'collect-and-sample': {
    title: 'Follow one signal through collection',
    caption: 'Instrumentation emits to a receiver. This example processes and exports the signal to its storage backend. Export queues can fill when the backend is unavailable.',
    diagram: <>
      <Flow labels={['Instrument', 'Receive', 'Process', 'Export']} />
      <path d="M474 65v24h-65m5-5-5 5 5 5" fill="none" stroke={secondary} strokeWidth="2" />
      <text x="397" y="95" fill={ink} textAnchor="end" fontSize="17">Storage and queries</text>
    </>,
  },
  'recovery-and-backups': {
    title: 'Restore time and data loss are distinct intervals',
    caption: 'The restored state is eight minutes older than the disruption. The disruption lasts twelve minutes until service is verified.',
    diagram: <>
      <path d="M55 53h425M55 46v14m170-14v14m255-14v14" fill="none" stroke={muted} strokeWidth="2" />
      <text x="55" y="34" textAnchor="middle" fill={ink} fontSize="17">12:00</text>
      <text x="225" y="34" textAnchor="middle" fill={ink} fontSize="17">12:08</text>
      <text x="480" y="34" textAnchor="middle" fill={ink} fontSize="17">12:20</text>
      <path d="M55 74v13h170V74" fill="none" stroke={secondary} strokeWidth="2" />
      <path d="M225 74v13h255V74" fill="none" stroke={accent} strokeWidth="2" />
      <text x="140" y="113" textAnchor="middle" fill={ink} fontSize="17">Data age · 8 min</text>
      <text x="352" y="113" textAnchor="middle" fill={ink} fontSize="17">Service interruption · 12 min</text>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const { title, caption, diagram } = figures[lesson.id];
  return <StaticFigure title={title} caption={caption} viewBox="0 0 540 140">{diagram}</StaticFigure>;
}
