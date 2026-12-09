import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function DecisionFigure({ title, caption, steps, connected = true }) {
  return <StaticFigure title={title} caption={caption} viewBox="0 0 320 222">
    <g fill="var(--text)" textAnchor="middle">
      {connected && <path d="M160 65v19m-4-5 4 5 4-5m-4 55v19m-4-5 4 5 4-5"
        fill="none" stroke="var(--chart-secondary)" strokeWidth="2" />}
      {steps.map(([label, action], index) => {
        const y = 15 + index * 69;
        return <g key={label}>
          <rect x="24" y={y} width="272" height="50" rx="5"
            fill="var(--surface)" stroke="var(--chart-axis)" />
          <text x="160" y={y + 19} fontSize="15" fontWeight="650">{label}</text>
          <text x="160" y={y + 37} fontSize="14">{action}</text>
        </g>;
      })}
    </g>
  </StaticFigure>;
}

function AuthorityFigure() {
  return <StaticFigure title="Two responsibilities at one handoff"
    caption="A build change is waiting for a reviewer. Inez owns the technical acceptance decision. Mira makes qualified time available and takes any shared commitment change to Ari."
    viewBox="0 0 320 164">
    <g fill="var(--text)" textAnchor="middle" fontSize="14">
      <rect x="60" y="12" width="200" height="35" rx="5" fill="var(--surface)" stroke="var(--chart-axis)" />
      <text x="160" y="35" fontWeight="650">Build change waiting</text>
      <path d="M160 47v22H80v19m80-19h80v19m-164-5 4 5 4-5m152 0 4 5 4-5"
        fill="none" stroke="var(--chart-secondary)" strokeWidth="2" />
      <rect x="9" y="88" width="142" height="57" rx="5" fill="var(--surface)" stroke="var(--chart-axis)" />
      <rect x="169" y="88" width="142" height="57" rx="5" fill="var(--surface)" stroke="var(--chart-axis)" />
      <text x="80" y="111" fontWeight="650">Inez · Tech lead</text>
      <text x="80" y="131">Accept evidence</text>
      <text x="240" y="111" fontWeight="650">Mira · Manager</text>
      <text x="240" y="131">Make time for review</text>
    </g>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  switch (lesson.id) {
    case 'from-engineer-to-manager': return <AuthorityFigure />;
    case 'what-a-one-on-one-is-for': return <DecisionFigure title="Take one work issue through a check"
      caption="A link is absent. Ask what got in the way. Agree who will help, what to try and when to see whether the next handoff worked."
      steps={[
        ['Observe', 'Find the missing link'],
        ['Ask and listen', 'Check the work conditions'],
        ['Agree and return', 'Name support and a date'],
      ]} />;
    case 'why-an-assignment-needs-an-agreement': return <DecisionFigure title="Alder’s delegation agreement" connected={false}
      caption="Jules can set the sandbox handoff layout. Mira frees time and confirms access. Inez owns technical acceptance, so a proposed change to the verification requirements goes to Inez."
      steps={[
        ['Jules · Own the outcome', 'Choose the handoff layout'],
        ['Mira · Provide support', 'Free time and confirm access'],
        ['Inez · Keep the standard', 'Approve evidence changes'],
      ]} />;
    case 'from-a-staffing-need-to-a-first-task': return <DecisionFigure title="Connect the work need to two evidence checks"
      caption="Define the work Alder needs. The panel checks comparable candidate evidence for the approved hiring authority. Separately, a supported rehearsal gives Inez evidence about a starter’s operational readiness."
      steps={[
        ['Define the work', 'Identify the required skill'],
        ['Assess comparably', 'Apply a common guide'],
        ['Support the new starter', 'Rehearse before taking cover'],
      ]} />;
    case 'when-a-concern-needs-a-process': return <StaticFigure title="Three routes for a concern"
      caption="Routine work gaps go to work support and a next check. Urgent safety or operational concerns go to the approved immediate response route. A sensitive report goes to the designated restricted channel."
      viewBox="0 0 320 222">
      <g fill="var(--text)" fontSize="14" textAnchor="middle">
        {[
          ['Routine work gap', 'Agree support and a check'],
          ['Urgent safety or operations', 'Use the immediate route'],
          ['Sensitive or formal concern', 'Use the designated channel'],
        ].map(([label, action], index) => {
          const y = 15 + index * 69;
          return <g key={label}>
            <rect x="24" y={y} width="272" height="50" rx="5" fill="var(--surface)" stroke="var(--chart-axis)" />
            <text x="160" y={y + 19} fontWeight="650">{label}</text>
            <text x="160" y={y + 37}>{action}</text>
          </g>;
        })}
      </g>
    </StaticFigure>;
    default: return null;
  }
}
