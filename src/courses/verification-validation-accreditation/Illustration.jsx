import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const sequences = {
  'intended-use': {
    title: 'From model specification to scoped use',
    caption: 'The benchmark checks a calculation, bench observations check representation, and the supervisor decides how to use the result.',
    rows: [
      ['Verification', 'Specified model → computed result'],
      ['Validation', 'Computed result ↔ bench observations'],
      ['Accreditation', 'Evidence → scoped decision'],
    ],
  },
  'data-provenance': {
    title: 'Lineage of the endpoint observation',
    caption: 'Keep the source identifiers and the exact transformation so the endpoint comparison can be reconstructed.',
    rows: [
      ['Raw logs', 'Probe IDs, temperatures and clock'],
      ['Align and derive', 'Shutoff marker, script and exclusions'],
      ['Matched endpoint', 'Excess 600 s after heater shutoff'],
    ],
  },
  'acceptance-and-traceability': {
    title: 'Three findings in an evidence trace',
    caption: 'A numerical result meets its criterion, a mean interval crosses the agreement limit, and an untested condition leaves a gap.',
    independent: true,
    rows: [
      ['C-NUM-01 · Met', 'E-07 error 0.0582 K ≤ 0.10 K', 'var(--green)'],
      ['C-AGR-02 · Inconclusive', 'Interval crosses the +0.50 K limit', 'var(--warm)'],
      ['C-COV-03 · Gap', 'No observations for the new condition', 'var(--muted)'],
    ],
  },
  'continuous-validation': {
    title: 'From a changed air path to renewed evidence',
    caption: 'Keep the original baseline and decision available while the supervisor reviews evidence for the changed system.',
    rows: [
      ['Change observed', 'Replacement screen changes airflow'],
      ['Pause and examine', 'Use physical trials and trace the impact'],
      ['Review new evidence', 'Supervisor decides whether to reinstate'],
    ],
  },
};

function Box({ x, y, width, title, detail, tone }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height="43" rx="5" fill="var(--plot)" stroke={tone} strokeWidth="1.4" />
      <text x={x + width / 2} y={y + 17} textAnchor="middle" fontSize="14" fontWeight="650" fill="var(--text)">{title}</text>
      <text x={x + width / 2} y={y + 34} textAnchor="middle" fontSize="12" fill="var(--muted)">{detail}</text>
    </g>
  );
}

export default function Illustration({ lesson }) {
  const markerId = useId();
  const marker = 'url(#' + markerId + ')';
  const arrow = (
    <defs>
      <marker id={markerId} viewBox="0 0 7 7" markerWidth="6" markerHeight="6"
        refX="6" refY="3.5" orient="auto">
        <path d="M0 0L7 3.5L0 7Z" fill="var(--muted)" />
      </marker>
    </defs>
  );

  if (lesson.id === 'conceptual-validation') {
    return (
      <StaticFigure title="Air temperature inside the bench enclosure"
        caption="The centre and corner probes can respond differently. The model boundary and the target probe belong in the use statement."
        viewBox="0 0 338 188">
        {arrow}
        <rect x="27" y="32" width="192" height="120" rx="4" fill="var(--plot)" stroke="var(--accent)" strokeWidth="1.6" strokeDasharray="5 3" />
        <text x="27" y="22" fill="var(--text)" fontSize="14">Bench enclosure</text>
        <circle cx="89" cy="117" r="4" fill="var(--green)" />
        <text x="89" y="138" fill="var(--text)" fontSize="12" textAnchor="middle">Corner probe</text>
        <circle cx="151" cy="72" r="4" fill="var(--green)" />
        <text x="151" y="93" fill="var(--text)" fontSize="12" textAnchor="middle">Centre probe</text>
        <line x1="219" y1="73" x2="219" y2="111" stroke="var(--green)" strokeWidth="4" />
        <path d="M179 111L249 92" fill="none" stroke="var(--muted)" strokeWidth="1.5" markerEnd={marker} />
        <text x="251" y="67" fill="var(--text)" fontSize="12">Room air</text>
        <text x="251" y="108" fill="var(--text)" fontSize="12">Vent flow</text>
        <text x="27" y="174" fill="var(--muted)" fontSize="12">Heater off during the cooldown</text>
      </StaticFigure>
    );
  }

  if (lesson.id === 'calibration-and-holdout') {
    return (
      <StaticFigure title="Separate runs before opening the holdout"
        caption="Freeze the fitted model using development runs. Compare its predictions with outcomes from fresh, independent runs."
        viewBox="0 0 338 244">
        {arrow}
        <Box x={69} y={8} width={200} title="Independent cooldown runs" detail="Assign whole runs to each role" tone="var(--accent)" />
        <path d="M169 51V65H89V80" fill="none" stroke="var(--muted)" strokeWidth="1.4" markerEnd={marker} />
        <path d="M169 65H249V80" fill="none" stroke="var(--muted)" strokeWidth="1.4" markerEnd={marker} />
        <Box x={14} y={80} width={150} title="Calibration runs" detail="Fit and freeze parameters" tone="var(--accent)" />
        <Box x={174} y={80} width={150} title="Holdout" detail="Reserve observed outcomes" tone="var(--green)" />
        <path d="M89 123V143 M89 186V196H149V204 M249 123V196H189V204" fill="none"
          stroke="var(--muted)" strokeWidth="1.4" markerEnd={marker} />
        <Box x={14} y={143} width={150} title="Frozen model" detail="Predict holdout outcomes" tone="var(--accent)" />
        <text x="169" y="224" textAnchor="middle" fontSize="14" fill="var(--text)">Compare predictions with observations</text>
      </StaticFigure>
    );
  }

  const sequence = sequences[lesson.id];
  if (!sequence) return null;
  return (
    <StaticFigure title={sequence.title} caption={sequence.caption} viewBox="0 0 338 192">
      {arrow}
      {!sequence.independent && <path d="M169 51V74 M169 118V141" fill="none" stroke="var(--muted)" strokeWidth="1.4" markerEnd={marker} />}
      {sequence.rows.map(([title, detail, tone], index) => (
        <Box key={title} x={36} y={8 + 67 * index} width={266} title={title} detail={detail}
          tone={tone ?? (index === 2 ? 'var(--green)' : 'var(--accent)')} />
      ))}
    </StaticFigure>
  );
}
