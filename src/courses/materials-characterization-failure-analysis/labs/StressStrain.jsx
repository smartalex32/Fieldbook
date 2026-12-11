import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, Plot, number, secondary } from './LabParts.jsx';
import { engineeringCurve } from './models.js';

const choices = { areas: [10, 15, 20, 25, 30], lengths: [25, 50, 75] };

export default function StressStrain({ area = 20, gauge = 50, row = 1 }) {
  const [section, setSection] = useState(choices.areas.includes(area) ? area : 20);
  const [length, setLength] = useState(choices.lengths.includes(gauge) ? gauge : 50);
  const [index, setIndex] = useState(Number.isInteger(row) && row >= 0 && row <= 5 ? row : 1);
  const { rows, maxStressMpa, modulusGpa } = engineeringCurve(section, length);
  const selected = rows[index];
  const axes = [
    { label: 'Synthetic raw tensile record', xLabel: 'Extension (mm)', yLabel: 'Force (kN)',
      xDomain: [0, 0.35], yDomain: [0, 5.3], xTicks: [0, 0.1, 0.2, 0.3], yTicks: [0, 1, 2, 3, 4, 5] },
    { label: 'Engineering response for original area ' + section + ' mm² and gauge ' + length + ' mm',
      xLabel: 'Strain (%)', yLabel: 'Stress (MPa)', xDomain: [0, 1.4], yDomain: [0, 500],
      xTicks: [0, 0.3, 0.6, 0.9, 1.2], yTicks: [0, 100, 200, 300, 400, 500] },
  ];
  const convert = [
    record => [record.extensionMm, record.forceKn],
    record => [100 * record.strain, record.stressMpa],
  ];
  const controls = <>
    <Slider name="Original area" value={section} min={10} max={30} step={5} format={value => value + ' mm²'} onChange={setSection} />
    <Slider name="Original gauge length" value={length} min={25} max={75} step={25} format={value => value + ' mm'} onChange={setLength} />
    <Slider name="Tensile record row" value={index} min={0} max={rows.length - 1}
      format={value => 'Row ' + (value + 1) + ' · ' + rows[value].forceKn + ' kN'} onChange={setIndex} />
  </>;
  return <Lab controls={controls} metrics={[
    ['Selected force / extension', selected.forceKn + ' kN / ' + selected.extensionMm + ' mm'],
    ['Selected stress / strain', number(selected.stressMpa, 4) + ' MPa / ' + number(selected.strain, 7) + ' m/m'],
    ['Illustrative initial modulus', number(modulusGpa, 4) + ' GPa'],
    ['Maximum recorded stress', number(maxStressMpa, 4) + ' MPa'],
  ]}
    headers={['Record', 'Force (kN)', 'Extension (mm)', 'Stress (MPa)', 'Strain (m/m)']}
    rows={rows.map((record, idx) => [idx === rows.length - 1 ? '6 · Final recorded' : String(idx + 1),
      record.forceKn, record.extensionMm, number(record.stressMpa, 6), number(record.strain, 9)])}
    interpretation="One synthetic force–extension record stays fixed. Changing the original section or gauge changes its reported engineering curve. This sparse record supports an illustrative slope and a maximum, with no reported yield value or material allowable.">
    <div className="characterization-pair">
      {axes.map((axesConfig, graphIndex) => {
        const [sx, sy] = convert[graphIndex](selected);
        return <Plot key={axesConfig.xLabel} axes={axesConfig}
          series={[{ name: axesConfig.label, tone: graphIndex ? secondary : undefined, values: rows.map(convert[graphIndex]) }]}
          caption={graphIndex ? 'Engineering values. A ring links to the same selected record.' : 'Recorded force and extension. A ring marks the selected row.'}>
          {(x, y) => <circle cx={x(sx)} cy={y(sy)} r="7" fill="none" stroke="var(--text)" strokeWidth="2"
            data-point-label={'Row ' + (index + 1) + ': ' + (graphIndex ? number(sy) + ' MPa' : sy + ' kN')} />}
        </Plot>;
      })}
    </div>
  </Lab>;
}
