import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const diagrams = {
  'generative-models': {
    title: 'Choose the output mechanism',
    caption: 'Lookup gives the stored value, classification assigns a label and generation samples a new output conditioned on input.',
    rows: [['Record ID', 'Lookup', 'Stored interval'], ['Request', 'Classifier', 'Routing label'], ['Evidence + task', 'Generator', 'Draft explanation']],
  },
  'inference-serving': {
    title: 'First token and later decode gaps',
    caption: 'The first token arrives after network transfer, queueing and prefill. Subsequent tokens are separated by decode gaps.',
    rows: [['Request', 'Queue + prefill', 'First token'], ['First token', 'Decode gaps', 'Last token']],
  },
  'retrieval-indexes': {
    title: 'Evidence from source to citation',
    caption: 'The record revision and span travel with the chunk. Query-time access checks determine which candidates can be supplied as evidence.',
    rows: [['Versioned record', 'Chunk + index', 'Candidate IDs'], ['Eligible IDs', 'Select excerpts', 'Cited draft']],
  },
  'bounded-loops': {
    title: 'Checkpoint the tool decision',
    caption: 'Before dispatch, persist the scoped proposal and consume the attempt. Persist the observation or reconcile the ambiguous outcome before deciding again.',
    rows: [['Proposal', 'Validate + allow', 'Record attempt'], ['Dispatch', 'Record outcome', 'Verify or stop']],
  },
  'mcp-and-a2a': {
    title: 'A tool call and a delegated task',
    caption: 'An MCP client requests a server tool through the host boundary. An A2A client sends a message to a remote agent and can track a task and its artifacts.',
    rows: [['MCP client', 'Tool call', 'Tool result'], ['A2A client', 'Remote task', 'Task artifact']],
  },
};

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;

  return <StaticFigure title={diagram.title} caption={diagram.caption} viewBox={`0 0 440 ${diagram.rows.length * 55 + 14}`}>
    {diagram.rows.map((row, index) => <g key={row[0]} transform={`translate(0 ${index * 55 + 10})`}>
      {row.map((label, column) => {
        const x = 5 + column * 148;
        const tone = column === 0 ? 'var(--accent)' : column === 2 ? 'var(--green)' : 'var(--muted)';
        return <g key={label}>
          <rect x={x} y={0} width={134} height={34} rx={6} fill="none" stroke={tone} />
          <text x={x + 67} y={22} textAnchor="middle" fontSize="15" fill="currentColor">{label}</text>
          {column < 2 && <path d={`M${x + 135} 17h11m-4 -4 4 4 -4 4`} fill="none" stroke="var(--muted)" />}
        </g>;
      })}
    </g>)}
  </StaticFigure>;
}
