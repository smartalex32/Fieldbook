import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import './modernization.css';

function Box({ x, y, width = 182, label, highlight = false }) {
  return <g>
    <rect x={x} y={y} width={width} height="40" rx="6" fill="var(--surface)"
      stroke={highlight ? 'var(--chart-secondary)' : 'var(--chart-axis)'} strokeWidth="2" />
    <text x={x + width / 2} y={y + 26} textAnchor="middle" fill="var(--text)" fontSize="18">{label}</text>
  </g>;
}

function Edges({ links }) {
  const tip = useId();
  return <g>
    <defs>
      <marker id={tip} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0 0 7 3.5 0 7Z" fill="var(--text)" />
      </marker>
    </defs>
    {links.map(([d, kind]) => <path key={d} d={d} fill="none" stroke="var(--text)" strokeWidth="1.5"
      strokeDasharray={kind === 'proposed' ? '6 5' : undefined} markerEnd={'url(#' + tip + ')'} />)}
  </g>;
}

function DependencyPanel({ proposed = false }) {
  return <StaticFigure
    title={proposed ? 'After · proposed fee interface' : 'Before · recovered fee path'}
    caption={proposed
      ? 'Dashed links show the proposed fee interface and supplier. The fee team owns the two-place currency promise. The report still depends on the loan ledger.'
      : 'Arrows point from consumer to supplier. Booking calls a concrete calculator and writes to the ledger. The day-end report reads the ledger.'}
    viewBox="0 0 460 224">
    <Edges links={[
      ['M208 47 H252', proposed ? 'proposed' : 'observed'],
      ...(proposed ? [['M343 67 V110', 'proposed']] : []),
      ['M117 67 V158'],
      ['M252 178 H208'],
    ]} />
    <Box x={26} y={27} label="Booking" />
    <Box x={252} y={27} label={proposed ? 'Fee interface' : 'Concrete calculator'} highlight={proposed} />
    {proposed && <Box x={252} y={110} label="Selected supplier" />}
    <Box x={26} y={158} label="Loan ledger" />
    <Box x={252} y={158} label="Day-end report" />
    <text x="343" y="91" fill="var(--text)" fontSize="16" textAnchor="middle"
      stroke="var(--plot)" strokeWidth="6" paintOrder="stroke">{proposed ? 'Fee team boundary' : 'Earlier implementation'}</text>
    <text x="105" y="124" fill="var(--text)" fontSize="16" textAnchor="end">Writes</text>
    <text x="232" y="207" fill="var(--text)" fontSize="16" textAnchor="middle">Reads</text>
  </StaticFigure>;
}

function CapabilityRouting() {
  return <StaticFigure title="Routing one capability"
    caption="The router sends cohort quotes to the candidate. Earlier quotes and all acceptances still reach the established application. The earlier application owns ledger writes."
    viewBox="0 0 470 244">
    <Edges links={[
      ['M146 120 H178'],
      ['M286 120 H304 V51 H336', 'proposed'],
      ['M286 120 H304 V199 H336'],
    ]} />
    <Box x={18} y={100} width={128} label="Loan desk" />
    <Box x={178} y={100} width={108} label="Router" />
    <Box x={336} y={31} width={118} label="Candidate" highlight />
    <Box x={336} y={179} width={118} label="Earlier app" />
    <text x="290" y="30" fill="var(--text)" fontSize="16" textAnchor="end">Cohort quotes</text>
    <text x="290" y="217" fill="var(--text)" fontSize="16" textAnchor="end">Other quotes and all saves</text>
  </StaticFigure>;
}

function RecoveryPaths() {
  return <StaticFigure title="Recovery depends on current state"
    caption="After stopping wider exposure, verify the earlier path against current data. A compatible path allows routing reversal. Incompatible data calls for controlled state recovery or a forward correction."
    viewBox="0 0 464 308">
    <Edges links={[
      ['M232 58 V81'],
      ['M232 121 V156 H116 V206'],
      ['M232 121 V156 H348 V206', 'proposed'],
    ]} />
    <Box x={124} y={18} width={216} label="Stop wider exposure" />
    <Box x={102} y={81} width={260} label="Inspect current data" highlight />
    <Box x={20} y={206} width={191} label="Restore earlier route" />
    <Box x={252} y={206} width={192} label="Repair route or data" />
    <text x="116" y="187" fill="var(--text)" fontSize="16" textAnchor="middle"
      stroke="var(--plot)" strokeWidth="6" paintOrder="stroke">Compatible</text>
    <text x="348" y="187" fill="var(--text)" fontSize="16" textAnchor="middle"
      stroke="var(--plot)" strokeWidth="6" paintOrder="stroke">Incompatible</text>
    <text x="232" y="282" fill="var(--text)" fontSize="18" textAnchor="middle">Verify acknowledged writes before reopening.</text>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  switch (lesson.id) {
    case 'recover-architecture':
      return <div className="modern-figure-pair"><DependencyPanel /><DependencyPanel proposed /></div>;
    case 'route-by-capability': return <CapabilityRouting />;
    case 'recover-after-cutover': return <RecoveryPaths />;
    default: return null;
  }
}
