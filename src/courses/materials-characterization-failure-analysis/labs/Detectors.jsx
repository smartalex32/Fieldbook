import React, { useState } from 'react';
import { Lab, Select } from './LabParts.jsx';

const views = {
  optical: { label: 'Reflected light', ridge: 'Visible edge', patch: 'Subtle contrast', signal: 'Reflected light' },
  secondary: { label: 'Secondary electrons', ridge: 'Strong relief contrast', patch: 'Subtle contrast', signal: 'Near-surface shape and edges' },
  backscatter: { label: 'Backscattered electrons', ridge: 'Subtle contrast', patch: 'Bright patch', signal: 'Composition, orientation and slope' },
};

export default function Detectors({ mode = 'optical' }) {
  const [view, setView] = useState(Object.hasOwn(views, mode) ? mode : 'optical');
  const selected = views[view];
  return <Lab controls={<Select label="Detector view" value={view} change={setView}
    choices={Object.entries(views).map(([id, item]) => [id, item.label])} />}
    metrics={[[ 'Field', 'E-17-A, 240 µm wide' ], [ 'Main contrast', selected.signal ]]}
    headers={['Feature', 'Current view', 'Local width', 'What to check']}
    rows={[
      ['R1 ridge', selected.ridge, '36 µm', 'Surface relief and preparation'],
      ['P1 patch', selected.patch, '60 µm', 'Local chemistry, orientation and slope'],
    ]}
    interpretation="All three views share the same schematic field and scale. Compare how features change prominence. Brightness alone gives no unique material identity.">
    <svg className="characterization-schematic" viewBox="0 0 340 190" role="img"
      aria-label={selected.label + ' synthetic section. R1: ' + selected.ridge + '. P1: ' + selected.patch}>
      <rect x="50" y="15" width="240" height="128" rx="4" fill="var(--chart-blue)" fillOpacity="0.15" />
      <path d="M68 122l36-91 35 18-38 81z" fill="var(--chart-primary)" fillOpacity={view === 'secondary' ? 0.85 : 0.24}
        stroke="var(--text)" strokeWidth="1.2" />
      <ellipse cx="232" cy="88" rx="30" ry="23" fill="var(--chart-warning)" fillOpacity={view === 'backscatter' ? 0.85 : 0.22}
        stroke="var(--text)" strokeDasharray="5 4" />
      <g fill="var(--text)" fontSize="15" fontWeight="600"><text x="112" y="104">R1</text><text x="209" y="91">P1</text>
        <text x="50" y="180">60 µm</text></g>
      <path d="M50 159h60m-60-4v8m60-8v8" stroke="var(--text)" strokeWidth="2" />
    </svg>
  </Lab>;
}
