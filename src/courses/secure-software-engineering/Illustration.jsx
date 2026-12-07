import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const rows = [
  ['ID token', 'Sign-in client', 'Verify the sign-in assertion'],
  ['Access token', 'Readings API', 'Validate token and object scope'],
  ['Workload credential', 'Queue service', 'Authenticate and authorise worker'],
];

export default function Illustration({ lesson }) {
  if (lesson.id !== 'delegation-and-service-identity') return null;
  return (
    <StaticFigure
      title="Three credentials and their recipients"
      caption="The sign-in client verifies its ID token. The readings API validates its access token and checks object scope. The queue service authenticates and authorises the export worker."
      viewBox="0 0 440 234"
    >
      {rows.map(([credential, recipient, check], index) => {
        const y = 12 + index * 74;
        return <g key={credential}>
          <rect x="12" y={y} width="416" height="62" rx="5" fill="var(--surface)" stroke="var(--line-strong)" />
          <text x="25" y={y + 24} fontSize="16" fontWeight="bold" fill="var(--accent)">{credential}</text>
          <text x="202" y={y + 24} fontSize="18" fill="var(--muted)">→</text>
          <text x="232" y={y + 24} fontSize="16" fontWeight="bold" fill="var(--text)">{recipient}</text>
          <text x="25" y={y + 47} fontSize="15" fill="var(--muted)">{check}</text>
        </g>;
      })}
    </StaticFigure>
  );
}
