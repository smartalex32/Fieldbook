import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Nodes({ labels }) {
  return <g textAnchor="middle" fontSize="17" fill="var(--text)">
    {labels.map((label, index) => {
      const left = 16 + 188 * index;
      return <g key={label}>
        <rect x={left} y="75" width="152" height="48" rx="7" fill="var(--surface)" stroke="var(--line)" />
        <text x={left + 76} y="105">{label}</text>
      </g>;
    })}
  </g>;
}

function ObservationStates() {
  return <StaticFigure
    title="Observation publication states"
    caption="Commit takes an observation from Pending to Stored. A send failure leaves it Stored. A publish confirmation moves it to Published, where a repeat confirmation leaves the state and publication count unchanged."
  >
    <Nodes labels={['Pending', 'Stored', 'Published']} />
    <g fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round">
      <path d="M168 99H204M197 94l7 5-7 5M356 99H392M385 94l7 5-7 5" />
      <path d="M254 75V54H306V75m-5-7 5 7 5-7M442 75V54H494V75m-5-7 5 7 5-7" />
    </g>
    <g textAnchor="middle" fill="var(--text)" fontSize="15">
      <text x="186" y="148">Commit</text>
      <text x="374" y="148">Confirm publication</text>
      <text x="280" y="42">Send fails</text>
      <text x="462" y="42">Repeat confirmation</text>
    </g>
  </StaticFigure>;
}

function EvidenceTrace() {
  return <StaticFigure
    title="Trace a finding back to its requirement"
    caption="The integration test T-17 checks requirement R-04 revision 2 for a single durable record after replay. Its B8 result records two rows. The evidence supports holding B8 and retesting after a fix."
  >
    <Nodes labels={['R-03 · rev 2', 'T-17 · fixture F-2', 'B8 · two rows']} />
    <g fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round">
      <path d="M168 90H204m-7-5 7 5-7 5M356 90H392m-7-5 7 5-7 5" />
    </g>
    <g fill="none" stroke="var(--green)" strokeWidth="2" strokeLinejoin="round">
      <path d="M204 108H168m7-5-7 5 7 5M392 108H356m7-5-7 5 7 5" />
    </g>
    <g textAnchor="middle" fill="var(--text)" fontSize="17">
      <text x="280" y="52">Which test checks the requirement?</text>
      <text x="280" y="155">Which requirement does the result support?</text>
    </g>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  if (lesson.id === 'decisions-and-states') return <ObservationStates />;
  if (lesson.id === 'traceability') return <EvidenceTrace />;
  return null;
}
