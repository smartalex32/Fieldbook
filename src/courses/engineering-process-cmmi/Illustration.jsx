import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Step({ x, y, width, label, record }) {
  return <g>
    <rect x={x} y={y} width={width} height="50" rx="5"
      fill="var(--surface)" stroke="var(--chart-axis)" />
    <text x={x + width / 2} y={y + 20} fontWeight="700">{label}</text>
    <text x={x + width / 2} y={y + 39}>{record}</text>
  </g>;
}

function Handoff() {
  return <StaticFigure title="A request moves through decisions"
    caption="A ready request carries the example into review. An accepted candidate moves to release with its check. If review finds a problem, the candidate returns for revision."
    viewBox="0 0 320 148">
    <g textAnchor="middle" fill="var(--text)" fontSize="13">
      <Step x={8} y={27} width={85} label="Ready" record="Example" />
      <Step x={118} y={27} width={85} label="Review" record="Decision" />
      <Step x={228} y={27} width={85} label="Release" record="Version" />
      <path d="M94 52h21m-6-5 6 5-6 5m95-5h21m-6-5 6 5-6 5M163 78v20H50V80m-5 6 5-6 5 6"
        fill="none" stroke="var(--chart-primary)" strokeWidth="2" />
      <text x="107" y="121">Send back for revision</text>
    </g>
  </StaticFigure>;
}

function ReleaseTrace() {
  return <StaticFigure title="Verify the revision across the release records"
    caption="The review decision and automated check cite candidate r43. The release record identifies r43 and the package digest. A check bound to a different revision leaves the evidence for r43 unresolved."
    viewBox="0 0 320 168">
    <g textAnchor="middle" fill="var(--text)" fontSize="13">
      <Step x={9} y={17} width={112} label="Review" record="Decision on r43" />
      <Step x={199} y={17} width={112} label="Automated check" record="Report on r43" />
      <path d="M65 68v18h95m95-18v18h-95v22m-5-6 5 6 5-6"
        fill="none" stroke="var(--chart-primary)" strokeWidth="2" />
      <Step x={96} y={111} width={128} label="Release record" record="r43 and digest" />
    </g>
  </StaticFigure>;
}

function ImprovementCycle() {
  return <StaticFigure title="A pilot ends with a decision about the next cycle"
    caption="Plan the backup review pilot and the rework limit. Run the trial. Check timing and rework. Use the results to decide whether to adopt the change or revise the next trial."
    viewBox="0 0 320 178">
    <g textAnchor="middle" fill="var(--text)" fontSize="13">
      <Step x={19} y={20} width={118} label="Plan" record="Set trial rules" />
      <Step x={183} y={20} width={118} label="Do" record="Run the pilot" />
      <Step x={183} y={109} width={118} label="Check" record="Compare results" />
      <Step x={19} y={109} width={118} label="Act" record="Decide next step" />
      <path d="M139 45h41m-6-5 6 5-6 5m68 22v33m-5-6 5 6 5-6m-66 35h-41m6-5-6 5 6 5M78 107V74m-5 6 5-6 5 6"
        fill="none" stroke="var(--chart-primary)" strokeWidth="2" />
    </g>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  switch (lesson.id) {
    case 'map-the-process': return <Handoff />;
    case 'trace-a-release-baseline': return <ReleaseTrace />;
    case 'run-an-improvement-cycle': return <ImprovementCycle />;
    default: return null;
  }
}
