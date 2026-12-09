import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function AuthorityFigure() {
  const roles = [
    { name: 'Mara', decision: 'Technical entry', x: 12, y: 20 },
    { name: 'Ivo', decision: 'Archive contract', x: 236, y: 20 },
    { name: 'Nadia', decision: 'Live activation', x: 124, y: 130 },
  ];
  return <StaticFigure title="Approval paths for the Alder pilot"
    caption="Mara decides technical entry. If the archive contract changes, Ivo’s approval is also required. Nadia decides live activation after the required approvals and operating checks. Sol implements and supplies evidence. Leena confirms staff availability, and Ruth decides scope or schedule changes."
    viewBox="0 0 448 220">
    <g fill="none" stroke="var(--chart-secondary)" strokeWidth="2">
      <path d="M112 89v17h112v24m-6-6 6 6 6-6" />
      <path d="M336 89v17H224" strokeDasharray="6 4" />
    </g>
    <g textAnchor="middle" fill="var(--text)">
      {roles.map(({ name, decision, x, y }) => <g key={name} transform={`translate(${x} ${y})`}>
        <rect width="200" height="69" rx="6" fill="var(--surface)" stroke="var(--chart-axis)" strokeWidth="2" />
        <text x="100" y="29" fontSize="22" fontWeight="650">{name}</text>
        <text x="100" y="53" fontSize="18">{decision}</text>
      </g>)}
    </g>
  </StaticFigure>;
}

function InterfaceFigure() {
  return <StaticFigure title="One reading reaches two receivers"
    caption="The recorder sends a queued reading with its original identity and fields. The proposed compatibility adapter translates it at the boundary. The archive and dashboard each receive it and each must reconcile their own copy."
    viewBox="0 0 448 248">
    <g fill="none" strokeWidth="2">
      <path d="M224 62v25m-6-6 6 6 6-6" stroke="var(--chart-primary)" />
      <path d="M224 139v18H112v24m-6-6 6 6 6-6" stroke="var(--chart-secondary)" />
      <path d="M224 157h112v24m-6-6 6 6 6-6" stroke="var(--chart-secondary)" />
    </g>
    <g textAnchor="middle" fill="var(--text)" fontSize="20">
      <rect x="84" y="10" width="280" height="52" rx="6" fill="var(--surface)" stroke="var(--chart-axis)" strokeWidth="2" />
      <text x="224" y="43">Gallery recorder</text>
      <rect x="84" y="87" width="280" height="52" rx="6" fill="var(--surface)" stroke="var(--chart-primary)" strokeWidth="2" />
      <text x="224" y="120">Compatibility adapter</text>
      <rect x="12" y="181" width="200" height="52" rx="6" fill="var(--surface)" stroke="var(--chart-axis)" strokeWidth="2" />
      <text x="112" y="214">Older archive</text>
      <rect x="236" y="181" width="200" height="52" rx="6" fill="var(--surface)" stroke="var(--chart-axis)" strokeWidth="2" />
      <text x="336" y="214">New dashboard</text>
    </g>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  if (lesson.id === 'map-decision-rights') return <AuthorityFigure />;
  if (lesson.id === 'what-changes-at-a-boundary') return <InterfaceFigure />;
  return null;
}
