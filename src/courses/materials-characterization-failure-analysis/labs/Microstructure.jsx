import React, { useState } from 'react';
import { Lab, Select, number } from './LabParts.jsx';
import { microstructure } from './models.js';

const fieldChoices = [['A', 'C-04-A'], ['B', 'C-04-B'], ['unscaled', 'C-04-A copy · scale missing'], ['unusable', 'C-04-X · unreadable']];

export default function Microstructure({ field = 'A', overlay = 'annotated', sample = 'selected' }) {
  const [view, setView] = useState(fieldChoices.some(([id]) => id === field) ? field : 'A');
  const [marks, setMarks] = useState(overlay === 'raw' ? 'raw' : 'annotated');
  const [sampling, setSampling] = useState(sample === 'both' ? 'both' : 'selected');
  const { active, companion, parts, omitted, counted, marked, fraction } = microstructure(view, sampling);
  const controls = <>
    <Select label="Prepared field" value={view} change={setView} choices={fieldChoices} />
    <label className="characterization-checkbox">
      <input type="checkbox" checked={marks === 'annotated'} onChange={event => setMarks(event.target.checked ? 'annotated' : 'raw')} />
      Show annotations
    </label>
    <Select label="Sample" value={sampling} change={setSampling}
      choices={[[ 'selected', active.id + ' only' ], [ 'both', active.id + ' + ' + companion.id ]]} />
  </>;
  return <Lab controls={controls} metrics={[
    ['Marked grid centres', marked + ' / ' + counted],
    ['Sampled area fraction', fraction == null ? 'Unavailable' : number(100 * fraction, 1) + '%'],
    ['Fields omitted', omitted],
  ]} status={fraction == null ? 'No usable cells remain. Area fraction is unavailable.' : undefined}
    headers={['Section record', 'Points', 'Marked', 'Field width', 'Preparation']}
    rows={parts.map(part => [part.id, part.voidCells ? '100' : 'Excluded', part.voidCells?.length ?? 'Unavailable',
      part.widthUm == null ? 'Unavailable' : part.widthUm + ' µm', 'Polished synthetic C-04 laminate section, equal-area grid'])}
    interpretation="Count grid centres that land on the assigned openings. Their fraction estimates area on the sampled planes. The drawn dark pixel area has no role in the count. The ratio is unitless, so it survives a missing length scale on the same equal-area grid.">
    {active.voidCells && <div>
      <svg className="characterization-schematic" viewBox="0 0 260 255" role="img"
        aria-label={'Synthetic ' + active.id + ', 10 by 10 equal-area sampling grid, ' + active.voidCells.length + ' centres assigned to openings'}>
        <rect x="30" y="12" width="200" height="200" fill="var(--chart-blue)" opacity="0.15" />
        {active.voidCells.map(index => {
          const x = 40 + index % 10 * 20;
          const y = 22 + Math.floor(index / 10) * 20;
          return <g key={index}>
            <ellipse cx={x} cy={y} rx={7} ry={5 + index % 3} fill="var(--chart-axis)" />
            {marks === 'annotated' && <path d={`M${x - 4} ${y - 4}l8 8m0-8-8 8`}
              stroke="var(--plot)" strokeWidth="2" />}
          </g>;
        })}
        {marks === 'annotated' && Array.from({ length: 11 }, (_, index) => (
          <path key={index} d={`M${30 + index * 20} 12v200M30 ${12 + index * 20}h200`}
            stroke="var(--chart-axis)" strokeWidth="0.7" />
        ))}
        {active.widthUm && <g fill="var(--text)" stroke="var(--text)">
          <path d="M30 225h50m-50-4v8m50-8v8" strokeWidth="2" />
          <text x="30" y="246" stroke="none" fontSize="15">60 µm</text>
        </g>}
      </svg>
      <p className="lab-caption">Synthetic field {active.id}. {active.widthUm ? 'One quarter of the field width is 60 µm.' : 'Scale missing. Length and physical area are unavailable.'}</p>
    </div>}
  </Lab>;
}
