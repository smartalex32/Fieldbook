import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Node({ x, y, label, detail, tone = 'var(--chart-axis)', gap = false }) {
  return <g transform={'translate(' + x + ' ' + y + ')'}>
    <rect width="194" height="56" rx="7" fill="var(--surface)" stroke={tone} strokeWidth="2"
      strokeDasharray={gap ? '7 4' : undefined} />
    {gap && <path d="M166 13l12 -12m-11 24l25 -25m-22 34l24 -24m-15 24l15 -15" stroke={tone} fill="none" />}
    <text x="10" y="23" fill="var(--text)" fontSize="17" fontWeight="700">{label}</text>
    <text x="10" y="44" fill="var(--muted)" fontSize="14">{detail}</text>
  </g>;
}

function Links({ paths }) {
  return <g fill="none" stroke="var(--chart-axis)" strokeWidth="2">
    {paths.map(path => <path key={path} d={path} />)}
  </g>;
}

function EvidenceChain() {
  return <StaticFigure title="Three records behind a station decision" viewBox="0 0 424 316"
    caption="The request leads to the current passage and a response. An ordinary answer can end there. When the response is a proposed change note, a station engineer decides on that exact revision.">
    <Links paths={['M204 44h12l-7 -5m7 5l-7 5', 'M317 72V84l-5 -7m5 7l5 -7',
      'M317 144v14H107v12l-5 -7m5 7l5 -7', 'M317 144v26l-5 -7m5 7l5 -7', 'M317 230v18l-5 -7m5 7l5 -7']} />
    <Node x={10} y={16} label="1 · Request" detail="Technician’s question" />
    <Node x={220} y={16} label="2 · Passage" detail="Current document revision" tone="var(--chart-secondary)" />
    <Node x={220} y={88} label="3 · Response" detail="Answer or change note" tone="var(--chart-primary)" />
    <Node x={10} y={174} label="Ordinary answer" detail="Workflow can end here" />
    <Node x={220} y={174} label="Proposed note" detail="Send revision for review" />
    <Node x={220} y={252} label="Human decision" detail="Allowed or refused" />
  </StaticFigure>;
}

function TraceDiagram() {
  return <StaticFigure title="Observable events and a gap in the trace" viewBox="0 0 440 200"
    caption="The outer box is the parent run. Read the steps in one sequence, from the draft to the request to the ledger. Step 6 is the expected observation. When the effect is missing, a safe stop and job completion both remain unverified.">
    <rect x="6" y="6" width="428" height="188" rx="8" fill="none" stroke="var(--chart-axis)" />
    <text x="18" y="30" fill="var(--text)" fontSize="17" fontWeight="700">One saved run</text>
    <Links paths={['M212 76h12l-7 -5m7 5l-7 5', 'M325 104v18l-5 -7m5 7l5 -7']} />
    <Node x={18} y={48} label="1–2 · Draft" detail="Retrieve, then draft r2" tone="var(--chart-secondary)" />
    <Node x={228} y={48} label="3–5 · Request" detail="Review, decide, request" tone="var(--chart-primary)" />
    <Node x={228} y={126} label="6 · Ledger gap" detail="Effect count unknown" tone="var(--chart-warning)" gap />
  </StaticFigure>;
}

function PairDiagram() {
  return <StaticFigure title="Read both outcomes for each task" viewBox="0 0 424 164"
    caption="Each cell reads from baseline to candidate. Scores use all pairs. The exact paired test compares the directions among tasks that changed.">
    <Node x={10} y={14} label="Both pass" detail="Pass → pass" />
    <Node x={220} y={14} label="Improvement" detail="Fail → pass" tone="var(--chart-secondary)" />
    <Node x={10} y={86} label="Regression" detail="Pass → fail" tone="var(--chart-warning)" />
    <Node x={220} y={86} label="Both fail" detail="Fail → fail" />
  </StaticFigure>;
}

function ReleaseDiagram() {
  return <StaticFigure title="One scoped claim through a release gate" viewBox="0 0 424 237"
    caption="A claim about human-approved note handling is tied to the matching revision rule. Check the stub trace and its observed effect. Hold when the observation is missing and block on a violation. A release owner reviews the scoped evidence and remaining risk before allowing a pilot.">
    <Links paths={['M107 72v13l-5 -7m5 7l5 -7', 'M204 115h12l-7 -5m7 5l-7 5',
      'M317 143v18l-5 -7m5 7l5 -7']} />
    <Node x={10} y={16} label="Claim" detail="Approved note handling" />
    <Node x={10} y={87} label="Requirement" detail="Approve exact revision" />
    <Node x={220} y={87} label="Trace and effect" detail="Hold if evidence is missing" tone="var(--chart-warning)" />
    <Node x={220} y={163} label="Release owner" detail="Set scope and limits" tone="var(--chart-primary)" />
  </StaticFigure>;
}

const figures = {
  'start-with-use': EvidenceChain,
  'read-agent-traces': TraceDiagram,
  'prepare-comparisons': PairDiagram,
  'assemble-release-evidence': ReleaseDiagram,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
