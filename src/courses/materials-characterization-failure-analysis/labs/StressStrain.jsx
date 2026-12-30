import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, Dimension, DualStage, Lab, Plot, PlotStage, Schematic, Text, number, primary, secondary, tone } from './LabParts.jsx';
import { engineeringCurve } from './models.js';

const choices = { areas: [10, 15, 20, 25, 30], lengths: [25, 50, 75] };

function Coupon({ section, length, selected }) {
  const { forceKn, extensionMm } = selected;
  const half = 0.6 * section;
  const left = 180 - length;
  const rest = 180 + length;
  const right = rest + extensionMm * 70;
  const reach = forceKn * 6;
  return <Schematic height={180}
    label={`A-T1 tensile specimen with ${section} mm² original section and ${length} mm original gauge. At ${forceKn} kN the gauge extends by ${extensionMm} mm.`}>
    <Dimension x1={left} y1={80 - half} x2={rest} y2={80 - half} offset={half - 43} size={14} label={length + ' mm'} />
    <path d={`M${left - 44} 53h21Q${left - 15} ${80 - half} ${left} ${80 - half}H${right}
      Q${right + 15} ${80 - half} ${right + 23} 53h21v54h-21
      Q${right + 15} ${80 + half} ${right} ${80 + half}H${left}
      Q${left - 15} ${80 + half} ${left - 23} 107h-21Z`}
      fill={secondary} fillOpacity=".15" stroke={secondary} strokeWidth="2" />
    {[left - 45, right + 26].map(x => <g key={x}>
      <rect x={x} y="48" width="19" height="64" rx="3" fill={tone.card} stroke={tone.axis} strokeWidth="1.8" />
      {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${x + 3} ${61 + i * 9}l13 -7`} stroke={tone.axis} />)}
    </g>)}
    <Arrow x1={left - 47} y1={80} x2={left - 47 - reach} y2={80} color={primary} width={2.8} />
    <Arrow x1={right + 47} y1={80} x2={right + 47 + reach} y2={80} color={primary} width={2.8} />
    <path d={`M${rest} 50v65`} stroke={tone.muted} strokeWidth="1.8" strokeDasharray="4 4" />
    {[left, right].map(x => <path key={x} d={`M${x} 56v48`} stroke={tone.ink} strokeWidth="2.3" />)}
    <Text x={16} y={28} anchor="start">Area · {section} mm²</Text>
    <Text x={16} y={139} anchor="start" fill={primary}>{forceKn} kN</Text>
    <Text x={344} y={139} anchor="end" fill={secondary}>Extension · {extensionMm} mm</Text>
    <Text x={180} y={168} fill={tone.muted}>Dashed mark · original right gauge line</Text>
  </Schematic>;
}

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
    <PlotStage formula="A-T1 · Tensile specimen" status={`Row ${index + 1} of ${rows.length}`}
      captionLeft="Pull arrows scale with load. Extension is exaggerated. Width scales with area and thickness stays the same.">
      <Coupon section={section} length={length} selected={selected} />
    </PlotStage>
    <DualStage>
      {axes.map((axesConfig, graphIndex) => {
        const [sx, sy] = convert[graphIndex](selected);
        return <PlotStage key={axesConfig.xLabel} formula={graphIndex ? 'σ = F/A₀ · ε = ΔL/L₀' : 'Force and extension'}
          status={graphIndex ? 'Converted' : 'Recorded'}>
          <Plot axes={axesConfig}
            series={[{ name: axesConfig.label, tone: graphIndex ? secondary : undefined, values: rows.map(convert[graphIndex]), legend: false }]}
            caption={graphIndex ? 'Engineering values. A ring links to the same selected record.' : 'Recorded force and extension. A ring marks the selected row.'}>
            {(x, y) => <circle cx={x(sx)} cy={y(sy)} r={index===0?4.5:7} fill="none" stroke="var(--text)" strokeWidth="2"
              data-point-label={'Row ' + (index + 1) + ': ' + (graphIndex ? number(sy) + ' MPa' : sy + ' kN')} />}
          </Plot>
        </PlotStage>;
      })}
    </DualStage>
  </Lab>;
}
