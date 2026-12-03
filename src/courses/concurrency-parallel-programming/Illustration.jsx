import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { diagrams } from './content/diagrams.js';

const nodeWidth = 140;
const nodeHeight = 36;

function Arrow({ from, to, label }) {
  const [a, b] = from;
  const [c, d] = to;
  const dx = c - a;
  const dy = d - b;
  const ratio = Math.min(nodeWidth / (2 * Math.abs(dx)), nodeHeight / (2 * Math.abs(dy)));
  const x1 = a + nodeWidth / 2 + dx * ratio;
  const y1 = b + nodeHeight / 2 + dy * ratio;
  const x2 = c + nodeWidth / 2 - dx * ratio;
  const y2 = d + nodeHeight / 2 - dy * ratio;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  const vertical = dx === 0;
  return <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--muted)" strokeWidth="2" />
    <path d="M-7 -4 L0 0 L-7 4" transform={'translate(' + x2 + ' ' + y2 + ') rotate(' + angle + ')'}
      fill="none" stroke="var(--muted)" strokeWidth="2" />
    {label && <text x={(x1 + x2) / 2 + (vertical ? 9 : 0)} y={(y1 + y2) / 2 - (vertical ? 0 : 7)}
      textAnchor={vertical ? 'start' : 'middle'} fontSize="12" fill="var(--text)"
      stroke="var(--plot)" strokeWidth="4" paintOrder="stroke">{label}</text>}
  </g>;
}

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;

  return <StaticFigure title={diagram.title} caption={diagram.caption} viewBox="0 0 560 232">
    {diagram.nodes?.map(([x, y, name]) => <g key={x + ',' + y}>
      <rect x={x} y={y} width={nodeWidth} height={nodeHeight} rx="5" fill="var(--surface, var(--plot))" stroke="var(--accent)" />
      <text x={x + nodeWidth / 2} y={y + 23} textAnchor="middle" fontSize="14" fill="var(--text)">{name}</text>
    </g>)}
    {diagram.arrows?.map(([from, to, label]) =>
      <Arrow key={from + '-' + to} from={diagram.nodes[from]} to={diagram.nodes[to]} label={label} />)}
    {diagram.lanes?.map(([name, values], row) => <g key={name}>
      <text x="12" y={55 + row * 60} fontSize="16" fill="var(--text)">{name}</text>
      {values.map((value, index) => <g key={index}>
        <rect x={133 + index * 51} y={29 + row * 60} width="47" height="42" rx="4"
          fill="var(--plot)" stroke={value === '—' || value.startsWith('t') ? 'var(--muted)' : 'var(--accent)'} />
        <text x={157 + index * 51} y={56 + row * 60} textAnchor="middle" fontSize="17" fill="var(--text)">{value}</text>
      </g>)}
    </g>)}
  </StaticFigure>;
}
