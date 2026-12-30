import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { CfdLab, Controls, ExactValues, LabSelect, PlotStage, Schematic, Takeaway } from './LabParts.jsx';
import { nozzle, balance, dispersion, flap, refinement } from './comparison-models.js';
import { Slot, Outlet, Plume, Cube, Flap } from '../figures/comparisons.jsx';

const experiments = {
  'nozzle-area': {
    name: 'Exit area', unit: 'mm²', initial: 1000, min: 500, max: 2000, step: 50, solve: nozzle, View: Slot,
    read: s => [['Exit speed', s.speed.toFixed(4), 'm/s'], ['Volume flow', 0.0006, 'm³/s']],
    explain: s => 'The exit arrow is ' + (s.speed/0.3).toFixed(2) + ' times the inlet length. Both sections carry the same volume each second.',
    limit: 'Steady water in a slot of fixed depth. There is no leakage or density change.',
  },
  'balance-outlet': {
    name: 'Trial outlet', unit: 'kg/s', initial: 0.10, min: 0.08, max: 0.16, step: 0.01, solve: balance, View: Outlet,
    read: s => [['Change needed', s.correction.toFixed(2), 'kg/s'], ['Corrected outlet', s.inlet, 'kg/s']],
    explain: s => s.correction === 0 ? 'The trial flow balances. No correction is needed.' :
      (s.correction > 0 ? 'Raise the cell pressure relative to its neighbour. Increase' : 'Lower the cell pressure relative to its neighbour. Reduce') + ' the outflow by ' + Math.abs(s.correction).toFixed(2) + ' kg/s. The neighbour receives the same corrected flow.',
    limit: 'The two dots show the direction of the relative pressure change only. The dashed guide ends at 0.12 kg/s. The short arrow shows the change, so a leftward arrow means less outflow. This single balance cannot solve the whole pressure field.',
  },
  dispersion: {
    name: 'Dispersion', unit: 'm²/s', initial: 0.01, min: 0.005, max: 0.04, step: 0.005, solve: dispersion, View: Plume,
    read: s => [['Standard deviation', s.sigma.toFixed(5), 'm'], ['Peak density', s.density(s.centre).toFixed(5), '1/m']],
    explain: s => 'After 20 s the shaded band extends ' + s.sigma.toFixed(3) + ' m either side of 5 m. More spreading lowers the peak.',
    limit: 'A point release moves at 0.25 m/s in an infinite uniform channel. Density here means the fraction of tracer per metre. The total area under the bell curve is one.',
  },
  'grid-cost': {
    name: 'Refinement per axis', unit: '×', initial: 2, solve: refinement, View: Cube,
    read: s => [['Cells', s.cells, 'cells'], ['Five fields', s.megabytes, 'MB'], ['Updates per original update', s.updates, '×']],
    explain: s => s.ratio === 1
      ? 'The original grid has two million cells. Both the cell count and the number of time steps stay unchanged.'
      : 'Each old cell becomes ' + s.ratio ** 3 + ' cells. Multiply by the step count factor of ' + s.ratio + ' to get ' + s.updates + ' times the work.',
    limit: 'Start with two million cells and five 8-byte values per cell. Assume constant work per update and a time step proportional to cell width. Storage excludes overhead.',
  },
  'flap-motion': {
    name: 'Stiffness', unit: 'N/m', initial: 400, min: 200, max: 1000, step: 20, solve: flap, View: Flap,
    read: s => [['Tip motion', s.travel.toFixed(4), 'mm'], ['Gap left', s.clearance.toFixed(4), 'mm']],
    explain: s => 'The tip moves ' + s.travel.toFixed(2) + ' mm and takes up ' + (5*s.travel).toFixed(1) + '% of the gap. A stiffer flap moves less.',
    limit: 'A steady 2 N load acts on a linear spring. The estimate leaves out vibration and changes in the flow as the gap closes.',
  },
};

export default function ComparisonLab({ experiment }) {
  const { name, unit, initial, min, max, step, solve, View, read, explain, limit } = experiments[experiment];
  const [value, setValue] = useState(initial);
  const state = solve(value);
  const reading = explain(state);
  return <CfdLab>
    <PlotStage><Schematic height={experiment === 'balance-outlet' ? 250 : 240} label={reading}><View state={state} /></Schematic></PlotStage>
    <Controls>{step ? <Slider name={name} value={value} min={min} max={max} step={step} onChange={setValue}
      format={n => n.toFixed(step < 0.01 ? 3 : step < 1 ? 2 : 0)+' '+unit} /> :
      <LabSelect name={name} choices={[[1, 'Original grid'], [2, 'Two per axis'], [4, 'Four per axis']]}
        value={value} onChange={n => setValue(Number(n))} />}</Controls>
    <Takeaway>{reading}</Takeaway>
    <p className="lab-caption">{limit}</p>
    <ExactValues label={name+' and results'} columns={['Quantity', 'Value', 'Unit']} rows={[[name, value, unit], ...read(state)]} />
  </CfdLab>;
}
