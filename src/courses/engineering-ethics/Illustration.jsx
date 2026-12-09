import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const diagrams = {
  'duties-and-authority': {
    title: 'Three questions for reviewing authority',
    caption: 'First ask what you can justify to the people affected. For each professional requirement, trace how it was adopted. For each legal duty, verify jurisdiction, role and activity.',
    rows: [
      ['Ethical reason', 'Who benefits or bears the harm?'],
      ['Professional requirement', 'Who adopted it and how?'],
      ['Legal duty', 'Which jurisdiction, role and activity?'],
    ],
  },
  'preserve-data-integrity': {
    title: 'Keep the evidence with the correction',
    caption: 'The ledger retains 30 attempted runs. The claim gives 24 classifiable passes and six unresolved attempts. The correction points to the old claim and the ledger so a reviewer can retrace the decision.',
    sequence: true,
    rows: [
      ['Run ledger', '30 attempts kept in the record'],
      ['Analysis', '24 passes + 6 unresolved attempts'],
      ['Correction', 'Link both records and notify users'],
    ],
  },
  'coordinate-a-disclosure': {
    title: 'Follow a defensive report to closure',
    caption: 'Use the designated restricted channel. Assign a triage and remediation owner and set a follow-up time. Confirm remediation and coordinate practical advice for people affected.',
    sequence: true,
    rows: [
      ['Report', 'Restricted summary and case reference'],
      ['Coordinate', 'Owners, mitigation and follow-up'],
      ['Verify and communicate', 'Check the change and share advice'],
    ],
  },
};

export default function Illustration({ lesson }) {
  const { title, caption, rows, sequence } = diagrams[lesson.id];

  return (
    <StaticFigure title={title} caption={caption} viewBox="0 0 340 256">
      <g fill="var(--text)" fontSize="15">
        {rows.map(([label, description], index) => {
          const y = 12 + index * 82;
          return (
            <g key={label}>
              <rect x="15" y={y} width="310" height="65" rx="4" fill="var(--surface)" stroke="var(--chart-axis)" />
              <path d={`M16 ${y + 9}v47`} fill="none" stroke={index === 0 ? 'var(--chart-primary)' : 'var(--chart-secondary)'} strokeWidth="3" />
              <text x="31" y={y + 26} fontWeight="700">{label}</text>
              <text x="31" y={y + 49}>{description}</text>
              {sequence && index < rows.length - 1 && (
                <path d={`M170 ${y + 65}v14m-4-4 4 4 4-4`} fill="none" stroke="var(--text)" />
              )}
            </g>
          );
        })}
      </g>
    </StaticFigure>
  );
}
