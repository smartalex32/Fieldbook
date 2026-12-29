import React, { useRef, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { usePlayback } from '../../../components/lab/LabBench.jsx';
import { candidates } from '../content/materials-data.js';
import LabPlot, { niceTicks, significant } from './LabPlot.jsx';
import { Arrow, Dimension, DualStage, MechLab, PlaybackBar, PlotStage, Schematic, Select, Text, tone } from './LabParts.jsx';
import { indices, rankMaterials, taperedBar } from './models.js';

const shapes = { Steel: 'circle', Aluminium: 'square', Titanium: 'diamond', Magnesium: 'triangle', Composite: 'diamond', Ceramic: 'square', Polymer: 'triangle', Wood: 'circle' };
const short = { a36: 'Steel', al6061: 'Al', ti64: 'Ti', mg: 'Mg', cfrp: 'CFRP', alumina: 'Alumina', nylon: 'Nylon', oak: 'Oak' };
const rowNames = { a36: 'A36 steel', al6061: '6061 Al', ti64: 'Ti-6Al-4V', mg: 'Mg alloy', cfrp: 'Carbon-epoxy', alumina: 'Alumina', nylon: 'Nylon 6,6', oak: 'Oak' };
const components = { 'stiff-tie': 'tie', 'stiff-beam': 'beam', 'stiff-plate': 'panel', 'strong-tie': 'tie', 'strong-beam': 'beam' };

/** Mass of an equal-performance part relative to A36 steel, on a log axis centred on 1. */
function MassRanking({ ranked, value, index }) {
  const axisLeft = 196;
  const axisRight = 384;
  const position = mass => axisLeft + (axisRight - axisLeft) * (Math.min(1, Math.max(-1, Math.log10(mass))) + 1) / 2;
  const rowTop = 52;
  const rowHeight = 28;
  const height = rowTop + ranked.length * rowHeight + 34;
  const reference = position(1);
  const stiff = index.axis === 'modulus';
  const label = `Mass of a ${components[index.id]} with equal ${stiff ? 'stiffness' : 'strength'}, relative to A36 steel, on a logarithmic scale. ${ranked.map(item => `${item.name} ${item.relativeMass.toFixed(2)}`).join(', ')}.`;
  return <Schematic width={400} height={height} label={label}>
    <Text x={8} y={20} size={14} weight={550} fill={tone.muted}>{`Equal-${stiff ? 'stiffness' : 'strength'} ${components[index.id]}`}</Text>
    <Text x={8} y={38} size={13} weight={500} fill={tone.muted}>mass relative to A36 steel</Text>
    {[0.1, 0.3, 1, 3, 10].map(tick => <g key={tick}>
      <line x1={position(tick)} x2={position(tick)} y1={rowTop - 6} y2={height - 28} stroke={tick === 1 ? tone.axis : tone.grid} strokeWidth={tick === 1 ? 1.8 : 1} />
      <Text x={position(tick)} y={height - 10} anchor="middle" size={13} weight={500} mono fill={tone.muted}>{tick === 1 ? '1×' : String(tick)}</Text>
    </g>)}
    <Text x={reference - 6} y={rowTop - 12} anchor="end" size={13.5} weight={500} fill={tone.teal}>← lighter</Text>
    <Text x={reference + 6} y={rowTop - 12} anchor="start" size={13.5} weight={500} fill={tone.muted}>heavier →</Text>
    {ranked.map((item, row) => {
      const y = rowTop + row * rowHeight + rowHeight / 2;
      const x = position(item.relativeMass);
      const meets = item.score >= value;
      const lighter = item.relativeMass <= 1;
      const fill = lighter ? tone.teal : tone.amber;
      return <g key={item.id}>
        <Text x={8} y={y + 5} size={14} weight={meets ? 650 : 500} fill={meets ? tone.ink : tone.muted}>{`${row + 1}. ${rowNames[item.id]}`}</Text>
        <Text x={axisLeft - 10} y={y + 5} anchor="end" size={13.5} mono fill={tone.muted}>{item.relativeMass < 9.95 ? item.relativeMass.toFixed(2) : item.relativeMass.toFixed(0)}</Text>
        <line x1={reference} x2={x} y1={y} y2={y} stroke={fill} strokeWidth="4" strokeLinecap="round" strokeOpacity="0.55" />
        <circle cx={x} cy={y} r="6" fill={meets ? fill : tone.plot} stroke={fill} strokeWidth="2.2" />
      </g>;
    })}
  </Schematic>;
}

// Rank eight representative materials with a performance index and show the guide line for one index value.
export function AshbyLab({ index: initialIndex = 'stiff-beam' }) {
  const [indexId, setIndexId] = useState(initialIndex);
  const [threshold, setThreshold] = useState(40);
  const index = { ...indices[indexId], id: indexId };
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
    x: Math.log10(item.density), y: logProperty(item), tone: tone.teal,
    shape: shapes[item.family], hollow: index.score(item) < value, label: short[item.id], labelBelow: item.id === 'a36',
  }));
  const top = ranked[0];
  const rows = ranked.map(item => [item.name, item.density, item.modulus, item.strength, significant(item.score, 4), item.relativeMass.toFixed(2)]);
  return <MechLab
    controls={<>
      <Select name="Performance index" value={indexId} onChange={setIndexId} wide
        choices={Object.entries(indices).map(([id, item]) => [id, `${item.name} (${item.symbol})`])} />
      <Slider name="Guide-line index as a share of the best" value={threshold} min={0} max={100} step={5} onChange={setThreshold} format={val => val + '%'} />
    </>}
    metrics={[
      ['Top-ranked material', top.name, 'success'],
      [`Index ${index.symbol} (SI units)`, significant(top.score, 4)],
      ['Materials at or above the line', `${above.length} of ${candidates.length}`],
      ['Top mass relative to steel', top.relativeMass.toFixed(3)],
      ['Aluminium mass relative to steel', ranked.find(item => item.id === 'al6061').relativeMass.toFixed(3)],
    ]}
    takeaway={`The index turns a design goal into one number to maximise. Every material on the same sloping guide line gives the same performance, and materials above it do better. The slope changes with the job, which is why a light stiff beam (E^½/ρ) favours different materials from a light stiff tie (E/ρ).`}
    notes={[
      'Filled markers meet the guide-line index. Hollow markers fall below it. At low thresholds the guide line can fall below the chart. Marker shapes group families: circle steel or wood, square aluminium or ceramic, diamond titanium or composite, triangle magnesium or polymer.',
      'Eight representative single values, not property ranges. Ranking uses one function and ignores cost, joining, corrosion and manufacture. The strength is yield for metals, fibre-direction tensile strength for the composite and flexural strength for alumina. Relative mass assumes the other design variables are free to change.',
    ]}
    table={{ summary: 'Inspect material property table', caption: 'Candidate properties, index score and mass relative to A36 for the selected index',
      columns: ['Material', 'ρ (kg/m³)', 'E (GPa)', 'Strength (MPa)', `${index.symbol}`, 'Relative mass'], rows }}>
    <DualStage>
      <PlotStage formula={`M = ${index.symbol} · guide slope ${Number((1 / index.exponent).toFixed(2))}`}
        status={`${above.length} of ${candidates.length} on or above`} captionLeft="Property chart, log–log axes" captionRight="Hollow: below the line">
        <LabPlot label={`Material chart for the ${index.name} index. The horizontal axis is the base-10 logarithm of density in kilograms per cubic metre and the vertical axis is the logarithm of ${stiff ? 'modulus in gigapascals' : 'strength in megapascals'}. ${above.length} of 8 materials lie on or above the guide line. Top ranked: ${top.name}.`}
          xLabel="log₁₀ density (kg/m³), 3 = 1,000" yLabel={stiff ? 'log₁₀ modulus (GPa)' : 'log₁₀ strength (MPa)'} xTicks={xTicks} compactXTicks={[2.6, 3.4, 4.0]} yTicks={yTicks} height={300}
          series={guide.length ? [{ data: guide, tone: tone.amber, dash: '6 4', name: 'Guide line, constant index' }] : []}
          points={points} />
      </PlotStage>
      <PlotStage formula="m / m_steel = M_steel / M" status={`Best: ${rowNames[top.id]}`} tone="success" captionLeft="Ranked by the selected index" captionRight="Log scale, 1× = steel">
        <MassRanking ranked={ranked} value={value} index={index} />
      </PlotStage>
    </DualStage>
  </MechLab>;
}

// ---------------------------------------------------------------- Finite elements

const refinement = [1, 2, 4, 8, 16, 32];

/** The tapered bar drawn as its mesh: element shading follows each element's constant stress. */
function MeshedBar({ elements, taper, force, result }) {
  const wall = 44;
  const tip = 356;
  const cy = 98;
  const rootHalf = 46;
  const half = x => rootHalf * (1 - (1 - taper) * x);
  const maxStress = Math.max(...result.stresses);
  const element = (index) => {
    const x1 = index / elements;
    const x2 = (index + 1) / elements;
    const px1 = wall + (tip - wall) * x1;
    const px2 = wall + (tip - wall) * x2;
    const share = result.stresses[index] / maxStress;
    return <polygon key={index} points={`${px1},${cy - half(x1)} ${px2},${cy - half(x2)} ${px2},${cy + half(x2)} ${px1},${cy + half(x1)}`}
      fill={tone.amber} fillOpacity={0.12 + 0.5 * share} stroke={tone.ink} strokeWidth={elements > 16 ? 0.8 : 1.4} />;
  };
  const label = `Bar fixed at the left wall and pulled by a ${force} kilonewton tip force, divided into ${elements} constant-area ${elements === 1 ? 'element' : 'elements'} with ${elements + 1} nodes. ${elements === 1 || taper === 1 ? 'The mesh gives one stress throughout.' : 'Stress increases towards the smaller end.'} The tip area is ${(taper * 100).toFixed(0)} percent of the root area.`;
  return <Schematic width={400} height={212} label={label}>
    <rect x={wall - 16} y={cy - 62} width="16" height="124" fill={tone.grid} stroke={tone.muted} strokeWidth="1.4" />
    {Array.from({ length: 8 }, (_, index) => <line key={index} x1={wall - 16} x2={wall} y1={cy - 58 + index * 16} y2={cy - 66 + index * 16 + 16} stroke={tone.muted} strokeWidth="1.2" />)}
    {Array.from({ length: elements }, (_, index) => element(index))}
    <path d={`M${wall} ${cy - rootHalf}L${tip} ${cy - half(1)}V${cy + half(1)}L${wall} ${cy + rootHalf}Z`} fill="none" stroke={tone.ink} strokeWidth="2" />
    {result.nodes.map((x, index) => (elements <= 16 || index % 2 === 0) && <circle key={index} cx={wall + (tip - wall) * x} cy={cy} r={elements > 8 ? 2.6 : 4} fill={tone.blue} />)}
    <Arrow x1={tip + 2} y1={cy} x2={tip + 38} y2={cy} color={tone.amber} width={3} head={10} />
    <Text x={tip + 20} y={cy - 12} anchor="middle" size={14} mono fill={tone.signal}>{`F ${force}`}</Text>
    <Text x={tip + 20} y={cy + 24} anchor="middle" size={13} mono fill={tone.signal}>kN</Text>
    <Text x={wall + 4} y={cy - rootHalf - 8} size={13.5} mono fill={tone.muted}>A₀ 1000 mm²</Text>
    <Text x={tip} y={cy - half(1) - 8} anchor="end" size={13.5} mono fill={tone.muted}>{`A₁ ${(taper * 1000).toFixed(0)} mm²`}</Text>
    <Dimension x1={wall} y1={186} x2={tip} y2={186} offset={0} label="" />
    <Text x={(wall + tip) / 2} y={180} anchor="middle" size={14} mono fill={tone.muted}>L = 1 m</Text>
    <Text x={(wall + tip) / 2} y={206} anchor="middle" size={14} weight={600}>{`${elements} ${elements === 1 ? 'element' : 'elements'} · ${elements + 1} nodes`}</Text>
  </Schematic>;
}

// A tapered bar solved with n constant-area elements, compared with the exact result.
export function FemLab() {
  const [elements, setElements] = useState(1);
  const [taper, setTaper] = useState(0.5);
  const [force, setForce] = useState(10);
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  const nextCount = count => refinement.find(item => item > count) ?? refinement[0];
  // Playback doubles the mesh about once a second until it reaches 32 elements.
  usePlayback({
    playing,
    onTick: dt => {
      elapsed.current += dt;
      if (elapsed.current < 1.1) return;
      elapsed.current = 0;
      const next = nextCount(elements);
      setElements(next);
      if (next >= refinement.at(-1)) setPlaying(false);
    },
  });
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
  const size = 1 / elements;
  const stressSteps = result.stresses.flatMap((value, index) => [[index * size, value / 1e6], [(index + 1) * size, value / 1e6]]);
  const exactStress = Array.from({ length: 41 }, (_, i) => [i / 40, result.exactStress(i / 40) / 1e6]);
  const stressTicks = niceTicks(0, result.exactStress(1) / 1e6 * 1.08, 4);
  const rows = [1, 2, 4, 8, 16, 32].map(count => {
    const item = setup(count);
    return [count, (item.tip * 1000).toFixed(5), (item.error * 100).toFixed(4)];
  });
  const errorTone = Math.abs(result.error) < 0.001 ? 'success' : Math.abs(result.error) < 0.01 ? 'signal' : 'danger';
  return <MechLab
    controls={<>
      <Slider name="Number of elements" value={elements} min={1} max={32} step={1} onChange={setElements} format={value => value + (value === 1 ? ' element' : ' elements')} />
      <Slider name="Tip area ÷ root area" value={taper} min={0.2} max={1} step={0.05} onChange={setTaper} format={value => value.toFixed(2)} />
      <Slider name="Tip force F" value={force} min={2} max={20} step={1} onChange={setForce} format={value => value + ' kN'} />
    </>}
    metrics={[
      ['FE tip displacement', `${(result.tip * 1000).toFixed(4)} mm`],
      ['Exact tip displacement', `${(result.exactTip * 1000).toFixed(4)} mm`],
      ['Signed tip error', `${(result.error * 100).toFixed(3)}%`, errorTone],
      ['First element stress (constant)', `${firstElementStress.toFixed(1)} MPa`],
      ['Exact stress at first element midpoint', `${exactMidpointStress.toFixed(1)} MPa`],
      ['Exact stress at fixed root', `${exactRootStress.toFixed(1)} MPa`],
    ]}
    takeaway="One element is exact for a uniform bar. For a tapered bar, each element holds one stress, so a coarse mesh turns a smooth stress rise into a staircase and misses the peak. Refining the mesh shrinks the steps and the displacement error falls quickly, which is the evidence that the answer has converged."
    notes={['Read the ticks as the vertical scales adjust to the load and taper. One-dimensional steel bar, 1 m long and 1000 mm² at the root, with E = 200 GPa. The area tapers linearly. For this tip-loaded bar each element carries the same force and uses its midpoint area, so its constant stress equals the exact stress there. The exact root stress uses the root area. The plot shows absolute tip error. The readout and table show signed error, with negative values indicating that the mesh underestimates tip displacement.']}
    table={{ summary: 'Inspect convergence table', caption: 'Tip displacement and error at 1 to 32 elements', columns: ['Elements', 'FE tip (mm)', 'Signed error (%)'], rows }}>
    <PlotStage formula="k_e = E·A_e / ℓ_e · K u = f" status={`${elements} ${elements === 1 ? 'element' : 'elements'}`} captionLeft="Mesh of the bar" captionRight={elements === 1 || taper === 1 ? 'One stress throughout' : 'Stress rises towards the tip'}>
      <MeshedBar elements={elements} taper={taper} force={force} result={result} />
      <div className="mech-stage-foot">
        <PlaybackBar playing={playing} onTogglePlay={() => {
          if (!playing && elements >= refinement.at(-1)) setElements(1);
          elapsed.current = 0;
          setPlaying(value => !value);
        }} onStep={() => {
          setPlaying(false);
          setElements(nextCount);
        }} onReset={() => {
          setPlaying(false);
          setElements(1);
        }} stepLabel="Double" readout={`Refine the mesh · ${elements} ${elements === 1 ? 'element' : 'elements'}`} />
      </div>
    </PlotStage>
    <DualStage>
      <PlotStage formula="u(x) = ∫ F / (E·A(x)) dx" status={`tip ${(result.tip * 1000).toFixed(4)} mm`} captionLeft="Displacement along the bar" captionRight="Circles: nodes">
        <LabPlot label={`Axial displacement along a 1 metre tapered bar. The finite element solution with ${elements} elements and the exact curve end at ${(result.tip * 1000).toFixed(4)} and ${(result.exactTip * 1000).toFixed(4)} millimetres.`}
          xLabel="Distance from the fixed root (m)" yLabel="Displacement (mm)" xTicks={[0, 0.25, 0.5, 0.75, 1]} compactXTicks={[0, 0.5, 1]} yTicks={niceTicks(0, topDisplacement * 1.1, 4)} height={240}
          series={[{ data: exact, tone: tone.teal, dash: '6 4', name: 'Exact solution' }, { data: fe, tone: tone.lime, name: 'Finite element solution' }]}
          points={elements <= 16 ? fe.map(([x, y]) => ({ x, y, tone: tone.lime, shape: 'circle' })) : []} />
      </PlotStage>
      <PlotStage formula="σ_e = F / A(midpoint)" status={`root ${exactRootStress.toFixed(1)} MPa`} captionLeft="Stress along the bar" captionRight="Steps: one value per element">
        <LabPlot label={`Axial stress along the bar. Each of the ${elements} elements carries one constant stress, drawn as a step. The exact stress rises smoothly from ${exactRootStress.toFixed(1)} megapascals at the root to ${(result.exactStress(1) / 1e6).toFixed(1)} at the tip.`}
          xLabel="Distance from the fixed root (m)" yLabel="Axial stress (MPa)" xTicks={[0, 0.25, 0.5, 0.75, 1]} compactXTicks={[0, 0.5, 1]} yTicks={stressTicks} height={240}
          series={[{ data: exactStress, tone: tone.teal, dash: '6 4', name: 'Exact stress' }, { data: stressSteps, tone: tone.amber, name: 'Element stress' }]} />
      </PlotStage>
    </DualStage>
    <PlotStage formula="Plot: |u_FE − u_exact| / u_exact × 100%" status={`Signed error: ${(result.error * 100).toFixed(3)}%`} tone={errorTone} captionLeft="Convergence of the tip displacement" captionRight="Amber: current mesh">
      <LabPlot label={`Absolute tip displacement error in percent against the number of elements. At ${elements} elements the error is ${(Math.abs(result.error) * 100).toFixed(4)} percent.`}
        xLabel="Number of elements" yLabel="Absolute tip error (%)" xTicks={[0, 8, 16, 24, 32]} compactXTicks={[0, 16, 32]} yTicks={niceTicks(0, topError, 4)} height={220}
        series={[{ data: errorCurve, tone: tone.blue, name: 'Absolute tip error' }]}
        points={[{ x: elements, y: Math.abs(result.error) * 100, tone: tone.amber, shape: 'diamond' }]} />
    </PlotStage>
  </MechLab>;
}
