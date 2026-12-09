import React, { useState } from 'react';
import { color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { candidates } from '../content/materials-data.js';
import LabPlot, { DataTable, niceTicks, significant } from './LabPlot.jsx';
import { indices, rankMaterials, taperedBar } from './models.js';

const shapes = { Steel: 'circle', Aluminium: 'square', Titanium: 'diamond', Magnesium: 'triangle', Composite: 'diamond', Ceramic: 'square', Polymer: 'triangle', Wood: 'circle' };
const short = { a36: 'Steel', al6061: 'Al', ti64: 'Ti', mg: 'Mg', cfrp: 'CFRP', alumina: 'Alumina', nylon: 'Nylon', oak: 'Oak' };

// Rank eight representative materials with a performance index and show the guide line for one index value.
export function AshbyLab({ index: initialIndex = 'stiff-beam' }) {
  const [indexId, setIndexId] = useState(initialIndex);
  const [threshold, setThreshold] = useState(40);
  const index = indices[indexId];
  const ranked = rankMaterials(candidates, indexId);
  const best = ranked[0].score;
  const value = best * threshold / 100;
  const stiff = index.axis === 'modulus';
  const logProperty = item => Math.log10(stiff ? item.modulus : item.strength);
  const offset = stiff ? 9 : 6;
  const above = ranked.filter(item => item.score >= value);
  const xTicks = [2.6, 3.0, 3.4, 3.8, 4.0];
  const yTicks = stiff ? [0, 0.5, 1, 1.5, 2, 2.5, 3] : [1, 1.5, 2, 2.5, 3, 3.5];
  // Intersect the line with the plot rectangle. Clamping y at both endpoints changes the slope.
  const intercept = Math.log10(value) / index.exponent - offset;
  const xStart = Math.max(xTicks[0], (yTicks[0] - intercept) * index.exponent);
  const xEnd = Math.min(xTicks.at(-1), (yTicks.at(-1) - intercept) * index.exponent);
  const guide = xStart < xEnd ? [xStart, xEnd].map(x => [x, x / index.exponent + intercept]) : [];
  const points = candidates.map(item => ({
    x: Math.log10(item.density), y: logProperty(item), tone: color.teal,
    shape: shapes[item.family], hollow: index.score(item) < value, label: short[item.id],
  }));
  const top = ranked[0];
  const rows = ranked.map(item => [item.name, item.density, item.modulus, item.strength, significant(item.score, 4), item.relativeMass.toFixed(2)]);
  return <div className="extra-lab mech-lab">
    <label className="lab-control"><span>Performance index</span>
      <select value={indexId} onChange={event => setIndexId(event.target.value)}>
        {Object.entries(indices).map(([id, item]) => <option key={id} value={id}>{item.name} ({item.symbol})</option>)}
      </select>
    </label>
    <Slider name="Guide-line index as a share of the best" value={threshold} min={0} max={100} step={5} onChange={setThreshold} format={val => val + '%'} />
    <LabPlot label={`Material chart for the ${index.name} index. The horizontal axis is the base-10 logarithm of density in kilograms per cubic metre and the vertical axis is the logarithm of ${stiff ? 'modulus in gigapascals' : 'strength in megapascals'}. ${above.length} of 8 materials lie on or above the guide line. Top ranked: ${top.name}.`}
      xLabel="log₁₀ density (kg/m³), 3 = 1,000" yLabel={stiff ? 'log₁₀ modulus (GPa)' : 'log₁₀ strength (MPa)'} xTicks={xTicks} compactXTicks={[2.6, 3.4, 4.0]} yTicks={yTicks}
      series={guide.length ? [{ data: guide, tone: color.amber, dash: '6 4', name: 'Guide line, constant index' }] : []}
      points={points} />
    <p className="lab-caption">Filled markers meet the guide-line index. Hollow markers fall below it. At low thresholds the guide line can fall below the chart. Marker shapes group families: circle steel or wood, square aluminium or ceramic, diamond titanium or composite, triangle magnesium or polymer.</p>
    <Metrics items={[
      ['Top-ranked material', top.name],
      [`Index ${index.symbol} (SI units)`, significant(top.score, 4)],
      ['Materials at or above the line', `${above.length} of ${candidates.length}`],
      ['Mass vs A36 steel at equal function', top.relativeMass.toFixed(2)],
    ]} />
    <p className="lab-caption">Eight representative single values, not property ranges. Ranking uses one function and ignores cost, joining, corrosion and manufacture. The strength is yield for metals, fibre-direction tensile strength for the composite and flexural strength for alumina. Relative mass assumes the other design variables are free to change.</p>
    <DataTable summary="Inspect material property table" caption="Candidate properties, index score and mass relative to A36 for the selected index"
      columns={['Material', 'ρ (kg/m³)', 'E (GPa)', 'Strength (MPa)', `${index.symbol}`, 'Relative mass']} rows={rows} />
  </div>;
}

// A tapered bar solved with n constant-area elements, compared with the exact result.
export function FemLab() {
  const [elements, setElements] = useState(1);
  const [taper, setTaper] = useState(0.5);
  const [force, setForce] = useState(10);
  const setup = count => taperedBar({ length: 1, rootArea: 1e-3, tipArea: 1e-3 * taper, modulus: 200e9, force: force * 1000, elements: count });
  const result = setup(elements);
  const fe = result.nodes.map((x, i) => [x, result.displacement[i] * 1000]);
  const exact = Array.from({ length: 41 }, (_, i) => [i / 40, result.exactDisplacement(i / 40) * 1000]);
  const errorCurve = Array.from({ length: 32 }, (_, i) => [i + 1, Math.abs(setup(i + 1).error) * 100]);
  const topDisplacement = Math.max(result.exactTip * 1000, 1e-6);
  const topError = Math.max(...errorCurve.map(point => point[1]), 0.5);
  const firstElementStress = result.stresses[0] / 1e6;
  const exactMidpointStress = result.exactStress(result.nodes[1] / 2) / 1e6;
  const exactRootStress = result.exactStress(0) / 1e6;
  const rows = [1, 2, 4, 8, 16, 32].map(count => {
    const item = setup(count);
    return [count, (item.tip * 1000).toFixed(5), (item.error * 100).toFixed(4)];
  });
  return <div className="extra-lab mech-lab">
    <Slider name="Number of elements" value={elements} min={1} max={32} step={1} onChange={setElements} format={value => value + (value === 1 ? ' element' : ' elements')} />
    <Slider name="Tip area ÷ root area" value={taper} min={0.2} max={1} step={0.05} onChange={setTaper} format={value => value.toFixed(2)} />
    <Slider name="Tip force F" value={force} min={2} max={20} step={1} onChange={setForce} format={value => value + ' kN'} />
    <LabPlot label={`Axial displacement along a 1 metre tapered bar. The finite element solution with ${elements} elements and the exact curve end at ${(result.tip * 1000).toFixed(4)} and ${(result.exactTip * 1000).toFixed(4)} millimetres.`}
      xLabel="Distance from the fixed root (m)" yLabel="Displacement (mm)" xTicks={[0, 0.25, 0.5, 0.75, 1]} compactXTicks={[0, 0.5, 1]} yTicks={niceTicks(0, topDisplacement * 1.1, 4)}
      series={[{ data: exact, tone: color.teal, dash: '6 4', name: 'Exact solution' }, { data: fe, tone: color.lime, name: 'Finite element solution' }]}
      points={fe.map(([x, y]) => ({ x, y, tone: color.lime, shape: 'circle' }))} />
    <LabPlot label={`Absolute tip displacement error in percent against the number of elements. At ${elements} elements the error is ${(Math.abs(result.error) * 100).toFixed(4)} percent.`}
      xLabel="Number of elements" yLabel="Absolute tip error (%)" xTicks={[0, 8, 16, 24, 32]} compactXTicks={[0, 16, 32]} yTicks={niceTicks(0, topError, 4)}
      series={[{ data: errorCurve, tone: color.blue, name: 'Absolute tip error' }]}
      points={[{ x: elements, y: Math.abs(result.error) * 100, tone: color.amber, shape: 'diamond' }]} />
    <Metrics items={[
      ['FE tip displacement', `${(result.tip * 1000).toFixed(4)} mm`],
      ['Exact tip displacement', `${(result.exactTip * 1000).toFixed(4)} mm`],
      ['Signed tip error', `${(result.error * 100).toFixed(3)}%`],
      ['First element stress (constant)', `${firstElementStress.toFixed(1)} MPa`],
      ['Exact stress at first element midpoint', `${exactMidpointStress.toFixed(1)} MPa`],
      ['Exact stress at fixed root', `${exactRootStress.toFixed(1)} MPa`],
    ]} />
    <p className="lab-caption">One-dimensional steel bar, 1 m long and 1000 mm² at the root, with E = 200 GPa. The area tapers linearly. For this tip-loaded bar each element carries the same force and uses its midpoint area, so its constant stress equals the exact stress there. The exact root stress uses the root area. The plot shows absolute tip error. The readout and table show signed error, with negative values indicating that the mesh underestimates tip displacement.</p>
    <DataTable summary="Inspect convergence table" caption="Tip displacement and error at 1 to 32 elements" columns={['Elements', 'FE tip (mm)', 'Signed error (%)']} rows={rows} />
  </div>;
}
