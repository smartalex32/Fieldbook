import React, { useState } from 'react';
import { Axes, Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, Select, blue, format, primary, secondary, warning } from './LabParts.jsx';
import { screenEnclosures, stiffnessIndex } from './models.js';

const geometries = [['panel', 'Panel in bending'], ['tie', 'Tie in tension']];
const massFormat = format('kg', 2);
const indexFormat = (value, geometry) => value.toFixed(3) + (geometry === 'panel' ? ' GPa⅓/(Mg/m³)' : ' GPa/(Mg/m³)');

function SelectionPlot({ candidates, floor, geometry, best }) {
  const slope = geometry === 'panel' ? 3 : 1;
  const intercept = best ? Math.log10(best.lower) - slope * Math.log10(best.density) : 0;
  const from = Math.max(0, (1 - intercept) / slope);
  const to = Math.min(0.6, (2 - intercept) / slope);
  const guide = geometry === 'panel' ? 'Panel equal-index guide' : 'Tie equal-index guide';
  const selection = best ? guide + ' through ' + best.label + '.' : 'No candidate passes all gates.';

  return <>
    <Axes label={'Synthetic enclosure material map. Rings pass all gates. Crosses fail at least one. ' + selection}
      xLabel="log₁₀ density (Mg/m³)" yLabel="log₁₀ modulus (GPa)"
      xDomain={[0, 0.6]} yDomain={[1, 2]} xTicks={[0, 0.2, 0.4, 0.6]} compactXTicks={[0, 0.3, 0.6]}
      yTicks={[1, 1.5, 2]} responsive>
      {(x, y) => <>
        {best && <line data-index-guide={guide}
          x1={x(from)} x2={x(to)} y1={y(intercept + slope * from)} y2={y(intercept + slope * to)}
          stroke={primary} strokeDasharray="6 4" strokeWidth={2} vectorEffect="non-scaling-stroke" />}
        <line x1={x(0)} x2={x(0.6)} y1={y(Math.log10(floor))} y2={y(Math.log10(floor))}
          stroke={warning} strokeDasharray="8 3 2 3" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        {candidates.map(candidate => {
          const left = x(Math.log10(candidate.density));
          const top = y(Math.log10(candidate.lower));
          const passes = candidate.failures.length === 0;
          return <g key={candidate.id} data-candidate-result={candidate.label + (passes ? ' passes' : ' fails')}>
            {passes
              ? <circle cx={left} cy={top} r={5} fill="var(--plot)" stroke={secondary} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
              : <path d={`M${left - 5} ${top - 5}l10 10m0 -10l-10 10`} stroke={blue} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />}
            <text x={left + 8} y={top + 4} fill="var(--text)" paintOrder="stroke" stroke="var(--chart-halo)"
              strokeWidth={3} strokeLinejoin="round">{candidate.id === 'polymer' ? 'Polymer' : candidate.label}</text>
          </g>;
        })}
      </>}
    </Axes>
    <Legend items={[
      ['Pass all gates (ring)', secondary], ['Fail a gate (cross)', blue], ['Stiffness floor (dash-dot)', warning],
      ...(best ? [['Equal-index guide at the lightest passing option (dashed)', primary]] : []),
    ]} />
  </>;
}

export default function Selection() {
  const [mass, setMass] = useState(115);
  const [modulus, setModulus] = useState(35);
  const [retention, setRetention] = useState(85);
  const [geometry, setGeometry] = useState('panel');
  const screened = screenEnclosures(mass / 100, modulus, retention);
  const passing = screened.filter(option => !option.failures.length).sort((a, b) => a.mass - b.mass);
  const best = passing[0];
  return <Lab
    controls={<>
      <Slider name="Maximum dry mass" value={mass} onChange={setMass} min={70} max={150} step={5} format={v => massFormat(v / 100)} />
      <Slider name="Minimum conservative modulus" value={modulus} onChange={setModulus} min={10} max={80} step={5} format={format('GPa')} />
      <Slider name="Minimum wet stiffness retention" value={retention} onChange={setRetention} min={75} max={100} format={v => v + '%'} />
      <Select name="Ideal index geometry" value={geometry} onChange={setGeometry} options={geometries} />
    </>}
    scope="Inputs are synthetic candidate designs. The logarithmic material map uses conservative directional modulus. The ideal geometry index uses the same modulus and the supplied density. The dashed guide follows that index for the lightest passing option. The trial ranks eligible options by supplied part mass."
    metrics={[[ 'Candidates passing all gates', passing.length], ...(best ? [['Lightest passing option', best.label], ['Passing dry mass', massFormat(best.mass)]] : [])]}
    headers={['Candidate', 'Mass (kg)', 'Density (Mg/m³)', 'Nominal (GPa)', 'Conservative (GPa)', 'Wet retention (%)', 'Ideal material index', 'Decision']}
    rows={screened.map(option => [
      option.label, option.mass.toFixed(2), option.density.toFixed(2), option.nominal, option.lower, option.retention,
      indexFormat(stiffnessIndex(option.lower, option.density, geometry), geometry),
      option.failures.length ? 'Fail · ' + option.failures.join(', ') : 'Pass',
    ])}
  >
    <SelectionPlot candidates={screened} floor={modulus} geometry={geometry} best={best} />
    <p className="materials-decision">{best ? best.label + ' is the lightest passing option.' : 'No candidate passes all constraints.'}</p>
  </Lab>;
}
