import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const figures = {
  'who-decides-next': {
    title: 'Two ways to choose a step',
    caption: 'The upper path applies the column check. The lower path lets the worker select permitted evidence before returning a proposal to the workflow.',
    rows: [
      ['Known column', 'Fixed check', 'Pass or return'],
      ['Unknown column', 'Inspect notes', 'Propose a mapping'],
    ],
  },
  'state-transition-table': {
    title: 'A state changes after the right event',
    caption: 'Recording an upload enables validation. A passing test ends the job. A failed test leaves a correction to make.',
    rows: [
      ['Waiting for file', 'Upload recorded', 'Ready to validate'],
      ['Ready to validate', 'Valid result', 'Done'],
      ['Ready to validate', 'Invalid result', 'Needs correction'],
    ],
  },
  'assign-the-parts': {
    title: 'Two contributions and one owner for the result',
    caption: 'The research and fixture tasks start from the same requirement and contribute evidence separately. Integration waits until both contributions are available.',
    rows: [
      ['Requirement', 'Research notes', 'Integration'],
      ['Requirement', 'Fixture result', 'Integration'],
    ],
  },
  'carry-the-source': {
    title: 'A handoff carries references to the evidence',
    caption: 'The source reader and test author have their own working sets. Each sends a stable reference to the reviewer, who can open the underlying artifact.',
    rows: [
      ['Source reader', 'Note v3, §4.2', 'Reviewer'],
      ['Test author', 'Fixture v4', 'Reviewer'],
    ],
  },
  'what-survives-a-crash': {
    title: 'Check the destination before repeating the operation',
    caption: 'The worker disappears before finishing the job record. The next worker reconciles the checkpoint with a separately saved destination result.',
    rows: [
      ['Previous worker', 'Committed result', 'Reply lost'],
      ['New worker', 'Read checkpoint', 'Check destination'],
    ],
  },
  'make-the-run-reviewable': {
    title: 'Test evidence and approval meet at one revision',
    caption: 'The verifier checks the proposed version. The integration decision requires passing evidence and permission for that same revision and the intended target.',
    rows: [
      ['Revision B', 'Fixture test', 'Result for B'],
      ['Revision B', 'Approval', 'Decision for B'],
    ],
  },
};

function DiagramLabel({ x, label }) {
  const wrapAt = label.length > 12 ? label.lastIndexOf(' ', 12) : -1;
  if (wrapAt < 0) return <text x={x} y="18">{label}</text>;
  return <text x={x} y="11">
    <tspan x={x}>{label.slice(0, wrapAt)}</tspan>
    <tspan x={x} dy="15">{label.slice(wrapAt + 1)}</tspan>
  </text>;
}

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const { title, caption, rows } = figure;
  return <StaticFigure title={title} caption={caption} viewBox={`0 0 420 ${rows.length * 52 + 14}`}>
    {rows.map(([input, operation, outcome], index) => (
      <g key={input + operation} transform={`translate(6 ${10 + index * 52})`}>
        <g fill="var(--surface)" stroke="var(--chart-secondary)">
          <rect width="124" height="36" rx="5" />
          <rect x="142" width="124" height="36" rx="5" stroke="var(--chart-primary)"
            strokeDasharray={lesson.id === 'who-decides-next' && index === 1 ? '4 2' : undefined} />
          <rect x="284" width="124" height="36" rx="5" />
        </g>
        <path d="M124 18h15m-5-5 5 5-5 5m132-5h15m-5-5 5 5-5 5" fill="none" stroke="var(--muted)" />
        <g fill="var(--text)" textAnchor="middle" dominantBaseline="central" fontSize="16">
          <DiagramLabel x={62} label={input} />
          <DiagramLabel x={204} label={operation} />
          <DiagramLabel x={346} label={outcome} />
        </g>
      </g>
    ))}
  </StaticFigure>;
}
