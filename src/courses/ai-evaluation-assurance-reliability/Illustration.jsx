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
  return <StaticFigure title="Three records behind a station decision" viewBox="0 0 424 215"
    caption="A technician’s question leads to the saved document passage and the draft. The passage anchors the answer. A separate human approval controls the exact note revision. Keep both records with the task.">
    <Links paths={['M204 44h12l-7 -5m7 5l-7 5', 'M317 72V84l-5 -7m5 7l5 -7', 'M317 144v12l-5 -7m5 7l5 -7']} />
    <Node x={10} y={16} label="1 · Request" detail="Technician’s question" />
    <Node x={220} y={16} label="2 · Passage" detail="Current document revision" tone="var(--chart-secondary)" />
    <Node x={220} y={88} label="3 · Response" detail="Answer or change note" tone="var(--chart-primary)" />
    <Node x={220} y={160} label="Human review" detail="Approval for exact revision" />
  </StaticFigure>;
}

function TraceDiagram() {
  return <StaticFigure title="Observable events and a gap in the trace" viewBox="0 0 424 232"
    caption="The outer run groups two serial branches. Steps 1 and 2 establish evidence and the draft. Steps 3 to 5 check the draft, human authority and the tool request. Step 6 is an expected observation. A missing effect cannot establish a safe stop or job completion. Numbers identify the steps in record order.">
    <Links paths={['M211 72v9H107v10m104 -10h106v10', 'M107 147v14l-5 -7m5 7l5 -7', 'M317 147v14l-5 -7m5 7l5 -7']} />
    <Node x={114} y={16} label="One saved run" detail="Parent for recorded steps" />
    <Node x={10} y={91} label="1–2 · Draft" detail="Retrieve, then draft r2" tone="var(--chart-secondary)" />
    <Node x={220} y={91} label="3–5 · Decision" detail="Review, approve, request" tone="var(--chart-primary)" />
    <Node x={10} y={163} label="Evidence record" detail="Passage and note revision" />
    <Node x={220} y={163} label="6 · Ledger gap" detail="Effect evidence missing" tone="var(--chart-warning)" gap />
  </StaticFigure>;
}

function PairDiagram() {
  return <StaticFigure title="Read both outcomes for each task" viewBox="0 0 424 164"
    caption="Two cells show matching outcomes, both pass and both fail. The remaining cells show improvement and regression. Scores use all pairs. The exact paired test compares the directions among tasks that changed.">
    <Node x={10} y={14} label="Both pass" detail="Baseline pass · candidate pass" />
    <Node x={220} y={14} label="Improvement" detail="Baseline fail · candidate pass" tone="var(--chart-secondary)" />
    <Node x={10} y={86} label="Regression" detail="Baseline pass · candidate fail" tone="var(--chart-warning)" />
    <Node x={220} y={86} label="Both fail" detail="Baseline fail · candidate fail" />
  </StaticFigure>;
}

function ReleaseDiagram() {
  return <StaticFigure title="One scoped claim through a release gate" viewBox="0 0 424 237"
    caption="A claim about human-approved note handling is tied to the matching revision rule. Check the stub trace and its observed effect. Hold when the observation is missing and block on a violation. A release owner reviews the scoped evidence and remaining risk before allowing a pilot.">
    <Links paths={['M107 72v13l-5 -7m5 7l5 -7', 'M204 115h12l-7 -5m7 5l-7 5',
      'M317 143v18l-5 -7m5 7l5 -7']} />
    <Node x={10} y={16} label="Claim" detail="Approved note handling" />
    <Node x={10} y={87} label="Requirement" detail="Human approves same revision" />
    <Node x={220} y={87} label="Trace and effect" detail="Hold if evidence is missing" tone="var(--chart-warning)" />
    <Node x={220} y={163} label="Release owner" detail="Decide scoped use and limits" tone="var(--chart-primary)" />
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
