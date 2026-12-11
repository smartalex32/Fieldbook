import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, Plot, Select, number, secondary, muted } from './LabParts.jsx';
import { phasePattern } from './models.js';

const offsets = [-0.4, 0.4];
const mixtures = [['A', 'Candidate A'], ['B', 'Candidate B'], ['both', 'A + B']];
const defaults = { widthDeg: 0.4, widthRaman: 8 };

export default function Diffraction({ mode = 'diffraction', mixture = 'A', offset = 0, widthDeg = 0.4, widthRaman = 8 }) {
  const [view, setView] = useState(mode === 'raman' ? 'raman' : 'diffraction');
  const [pattern, setPattern] = useState(mixtures.some(([id]) => id === mixture) ? mixture : 'A');
  const [shift, setShift] = useState(Number.isFinite(offset) && offset >= -0.4 && offset <= 0.4 ? offset : 0);
  const [widths, setWidths] = useState({
    widthDeg: [0.2, 0.4, 0.6, 0.8, 1].includes(widthDeg) ? widthDeg : defaults.widthDeg,
    widthRaman: [4, 8, 12, 16, 20, 24].includes(widthRaman) ? widthRaman : defaults.widthRaman,
  });
  const raman = view === 'raman';
  const unit = raman ? 'cm⁻¹' : '°';
  const widthKey = raman ? 'widthRaman' : 'widthDeg';
  const model = phasePattern({ mode: view, mixture: pattern, width: widths[widthKey], offset: shift });
  const reference = phasePattern({ mode: view, mixture: 'both' }).lines;
  const xTicks = raman ? [300, 450, 600, 750, 900] : [35, 45, 55, 65, 70];
  const coordinate = value => number(value, 5) + ' ' + unit;
  const controls = <>
    <Select label="Pattern type" value={view} change={setView} choices={[[ 'diffraction', 'Diffraction' ], [ 'raman', 'Synthetic Raman lines' ]]} />
    <Select label="Candidate mixture" value={pattern} change={setPattern} choices={mixtures} />
    <Slider name="Gaussian component full width at half maximum" value={widths[widthKey]} min={raman ? 4 : 0.2} max={raman ? 24 : 1} step={raman ? 4 : 0.2}
      format={coordinate} onChange={value => setWidths(current => ({ ...current, [widthKey]: value }))} />
    {!raman && <Slider name="Instrument zero offset" value={shift} min={offsets[0]} max={offsets[1]} step={0.1}
      format={coordinate} onChange={setShift} />}
  </>;
  const comparisonX = raman ? 404 : 63;
  const comparisonSignal = model.values.find(([x]) => x === comparisonX)[1];
  const rows = reference.map(line => {
    const used = model.lines.find(candidate => candidate.candidate === line.candidate && candidate.index === line.index);
    return [line.candidate + ' · ' + line.index, coordinate(line.nominal), used ? coordinate(used.centre) : 'Not included',
      used?.height ?? 'Not included'];
  });
  return <Lab controls={controls} metrics={[
    ['Gaussian component width at half maximum', coordinate(model.fwhm)],
    [raman ? 'Selected first centre' : 'Common model centre', coordinate(model.lines[0].centre)],
    ['Pattern evidence', raman ? 'Neighbouring bands can blend' : 'Shared first line is ambiguous'],
    ['Model signal at ' + coordinate(comparisonX), number(comparisonSignal, 5)],
  ]} headers={['Assigned reference line', 'Nominal centre', 'Simulated centre', 'Simulated component height']} rows={rows}
    interpretation={raman
      ? 'A wider component can make its neighbour hard to separate on the dashed synthetic curve. Compare additional bands before identifying a compound.'
      : 'A shared line can fit both phases. Compare additional lines before assigning the phase. Inferring composition from height would require a different model.'}>
    <Plot axes={{ label: raman ? 'Synthetic Raman pattern with assigned candidate line positions' :
      'Synthetic diffraction pattern with an ambiguous common line at ' + coordinate(model.lines[0].centre),
      xLabel: raman ? 'Raman shift (cm⁻¹)' : 'Scattering angle 2θ (°)', yLabel: 'Relative signal',
      xDomain: [xTicks[0], xTicks.at(-1)], yDomain: [0, 1.2], xTicks, yTicks: [0, 0.4, 0.8, 1.2] }}
      series={[{ name: 'Predicted curve', kind: 'predicted', values: model.values }]}
      caption={(raman ? 'Synthetic Raman model.' : 'First-order powder model at 0.15406 nm.') +
        ' The baseline is 0.035 with zero random noise. Reference sticks mark positions. Their heights are assigned for display.'}>
      {(x, y) => reference.map(line => {
        if (!raman && line.index === 1 && line.candidate === 'B') return null;
        const label = !raman && line.index === 1 ? 'A/B' : line.candidate;
        const labelHeight = raman && line.candidate === 'B' ? 0.45 : 0.28;
        return <g key={line.candidate + line.index}>
          <line x1={x(line.nominal)} x2={x(line.nominal)} y1={y(0)} y2={y(0.25)}
            stroke={line.candidate === 'A' ? muted : secondary} strokeWidth="2" />
          <text x={x(line.nominal)} y={y(labelHeight)} textAnchor="middle">{label}</text>
        </g>;
      })}
    </Plot>
  </Lab>;
}
