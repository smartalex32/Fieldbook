import React, { useRef, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { usePlayback } from '../../../components/lab/LabBench.jsx';
import { candidates } from '../content/materials-data.js';
import LabPlot, { niceTicks, significant } from './LabPlot.jsx';
import { Arrow, Dimension, DualStage, MechLab, PlaybackBar, PlotStage, Schematic, Select, Text, tone } from './LabParts.jsx';
import { indexThreshold, indices, rankMaterials, taperedBar } from './models.js';

const shapes = { Steel: 'circle', Aluminium: 'square', Titanium: 'diamond', Magnesium: 'triangle', Composite: 'diamond', Ceramic: 'square', Polymer: 'triangle', Wood: 'circle' };
const short = { a36: 'Steel', al6061: 'Al', ti64: 'Ti', mg: 'Mg', cfrp: 'CFRP', alumina: 'Alumina', nylon: 'Nylon', oak: 'Oak' };
const rowNames = { a36: 'A36 steel', al6061: '6061 Al', ti64: 'Ti-6Al-4V', mg: 'Mg alloy', cfrp: 'Carbon-epoxy', alumina: 'Alumina', nylon: 'Nylon 6,6', oak: 'Oak' };
const components = { 'stiff-tie': 'tie', 'stiff-beam': 'beam', 'stiff-plate': 'panel', 'strong-tie': 'tie', 'strong-beam': 'beam' };

/** Mass of an equal-performance part relative to A36 steel, on a log axis with a reference at 1. */
function MassRanking({ ranked, value, index }) {
  const axisLeft = 196;
  const axisRight = 384;
  const position = mass => axisLeft + (axisRight - axisLeft) * Math.log10(mass / 0.03) / 3;
  const rowTop = 52;
  const rowHeight = 28;
  const height = rowTop + ranked.length * rowHeight + 34;
  const reference = position(1);
  const stiff = index.axis === 'modulus';
  const label = `Mass of a ${components[index.id]} with equal ${stiff ? 'stiffness' : 'strength'}, relative to A36 steel, on a logarithmic scale. ${ranked.map(item => `${item.name} ${item.relativeMass.toFixed(3)}`).join(', ')}.`;
  return <Schematic width={400} height={height} label={label}>
    <Text x={8} y={20} size={14} weight={550} fill={tone.muted}>{`Equal-${stiff ? 'stiffness' : 'strength'} ${components[index.id]}`}</Text>
    <Text x={8} y={38} size={13} weight={500} fill={tone.muted}>mass relative to A36 steel</Text>
    {[0.03, 0.1, 0.3, 1, 3, 10, 30].map(tick => <g key={tick}>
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
        <Text x={axisLeft - 10} y={y + 5} anchor="end" size={13.5} mono fill={tone.muted}>{item.relativeMass.toFixed(3)}</Text>
        <line x1={reference} x2={x} y1={y} y2={y} stroke={fill} strokeWidth="4" strokeLinecap="round" strokeOpacity="0.55" />
        <circle cx={x} cy={y} r="6" fill={meets ? fill : tone.plot} stroke={fill} strokeWidth="2.2" />
      </g>;
    })}
  </Schematic>;
}

// Put the material names beside their markers. Both the guide slope and the
// distance between points change with the selected index and the plot width.
function materialNames(points, guide, x, y, top, bottom, left, right) {
  const marks = points.map(p => ({ x: x(p.x), y: y(p.y) }));
  const lines = guide.map(([u, v]) => [x(u), y(v)]);
  const reserved = [];
  return points.map(({ name }, i) => {
    const { x: px, y: py } = marks[i];
    const width = 6.8 * name.length;
    const places = [
      [10, -10], [-10 - width, -10], [10, 11], [-10 - width, 11],
      [-width / 2, -18], [-width / 2, 19], [11, 0], [-11 - width, 0],
    ];
    // When the line passes near a cluster, try successive rows above and
    // below the marker, sliding the label along each row to clear its neighbours.
    for (const dy of [-16, 16, -22, 22, -28, 28, -34, 34]) {
      for (const dx of [-width / 2, -width, 0, -width + 10, -10, -width - 10, 10]) places.push([dx, dy]);
    }
    let best;
    for (const [dx, dy] of places) {
      const a = Math.max(left + 3, Math.min(right - width - 2, px + dx));
      const b = a + width;
      const mid = Math.max(top + 8, Math.min(bottom - 8, py + dy));
      const near = (u, pad) => u > a - pad && u < b + pad;
      let cost = 0;
      if (marks.some(p => near(p.x, 8) && Math.abs(mid - p.y) < 15)) cost += 100;
      if (reserved.some(r => a < r.b + 4 && b > r.a - 4 && Math.abs(mid - r.mid) < 15)) cost += 50;
      if (lines.length) {
        const [[x0, y0], [x1, y1]] = lines;
        const height = u => y0 + (y1 - y0) * (u - x0) / (x1 - x0);
        if (height(a - 3) > mid - 10 && height(b + 3) < mid + 10) cost += 20;
      }
      if (!best || cost < best.cost) best = { a, b, mid, cost };
      if (cost === 0) break;
    }
    reserved.push(best);
    return <text key={name} x={best.a} y={best.mid + 4} className="plot-label" fontFamily="var(--mono)">{name}</text>;
  });
}

// Rank eight representative materials with a performance index and show the guide line for one index value.
export function AshbyLab({ index: initialIndex = 'stiff-beam' }) {
  const [indexId, setIndexId] = useState(initialIndex);
  const [threshold, setThreshold] = useState(40);
  const index = { ...indices[indexId], id: indexId };
  const ranked = rankMaterials(candidates, indexId);
  const best = ranked[0].score;
  const value = indexThreshold(best, threshold);
  const stiff = index.axis === 'modulus';
  const logProperty = item => Math.log10(stiff ? item.modulus : item.strength);
  const offset = stiff ? 9 : 6;
  const above = ranked.filter(item => item.score >= value);
  const densities = [500, 1000, 2000, 5000, 10000];
  const xTicks = densities.map(Math.log10);
  const properties = stiff ? [1, 10, 100, 1000] : [10, 100, 1000, 3000];
  const yTicks = properties.map(Math.log10);
  // Intersect the line with the plot rectangle. Clamping y at both endpoints changes the slope.
  const intercept = value > 0 ? Math.log10(value) / index.exponent - offset : null;
  const xStart = Math.max(xTicks[0], (yTicks[0] - intercept) * index.exponent);
  const xEnd = Math.min(xTicks.at(-1), (yTicks.at(-1) - intercept) * index.exponent);
  const guide = value > 0 && xStart < xEnd ? [xStart, xEnd].map(x => [x, x / index.exponent + intercept]) : [];
  const points = candidates.map(item => ({
    x: Math.log10(item.density), y: logProperty(item), tone: tone.teal,
    shape: shapes[item.family], hollow: index.score(item) < value, name: short[item.id],
  }));
  const top = ranked[0];
  const rows = ranked.map(item => [item.name, item.density, item.modulus, item.strength, significant(item.score, 4), item.relativeMass.toFixed(3)]);
  return <MechLab
    controls={<>
      <Select name="Performance index" value={indexId} onChange={setIndexId} wide
        choices={Object.entries(indices).map(([id, item]) => [id, `${item.name} (${item.symbol})`])} />
      <Slider name="Guide-line index as a share of the best" value={threshold} min={0} max={100} step={5} onChange={setThreshold} format={val => val + '%'} />
    </>}
    metrics={[
      ['Top-ranked material', top.name],
      ['Best index (SI units)', `${significant(top.score, 4)} (${index.symbol})`],
      ['Materials at or above the line', `${above.length} of ${candidates.length}`],
      ['Top mass relative to steel', top.relativeMass.toFixed(3)],
      ['Aluminium mass relative to steel', ranked.find(item => item.id === 'al6061').relativeMass.toFixed(3)],
    ]}
    takeaway={indexId==='stiff-tie'
      ? 'Aluminium now weighs almost the same as steel (0.997 times as much), because their E/ρ values are nearly equal. Alumina ranks first, but small flaws can snap it in tension. A minimum fracture toughness could remove it before ranking.'
      : `${top.name} ranks first for this ${components[indexId]}. It needs ${top.relativeMass.toFixed(3)} times the mass of steel for equal ${stiff?'stiffness':'strength'}. ` +
        (stiff ? 'Changing the section changes how much the modulus matters. Check stiffness across the fibres separately.' : 'This comparison uses strength along the fibres. Check the other directions and the joints separately.')}
    notes={[
      'Filled markers meet the guide-line index. Hollow markers fall below it. At low thresholds the guide line can fall below the chart. Marker shapes group families: circle steel or wood, square aluminium or ceramic, diamond titanium or composite, triangle magnesium or polymer.',
      'Eight representative single values, not property ranges. Ranking uses one function and ignores cost, joining, corrosion and manufacture. The strength is yield for metals, fibre-direction tensile strength for the composite and flexural strength for alumina. For nylon use an assumed yield stress of 80 MPa. For oak the 40 MPa along the grain is a deliberately low teaching bending strength, used for both rankings. A real tie needs tensile data. Relative mass assumes the other design variables are free to change.',
    ]}
    table={{ summary: 'Inspect material property table', caption: 'Candidate properties, index score and mass relative to A36 for the selected index',
      columns: ['Material', 'ρ (kg/m³)', 'E (GPa)', 'Strength (MPa)', `${index.symbol}`, 'Relative mass'], rows }}>
    <DualStage>
      <PlotStage formula={`M = ${index.symbol} · guide slope ${Number((1 / index.exponent).toFixed(2))}`}
        status={`${above.length} of ${candidates.length} on or above`} captionLeft="Property chart, log–log axes" captionRight="Hollow: below the line">
        <LabPlot label={`Material chart for the ${index.name} index. The horizontal axis is the base-10 logarithm of density in kilograms per cubic metre and the vertical axis is the logarithm of ${stiff ? 'modulus in gigapascals' : 'strength in megapascals'}. ${above.length} of 8 materials lie on or above the guide line. Top ranked: ${top.name}.`}
          xLabel="Density (kg/m³), log scale" yLabel={stiff ? 'Modulus (GPa), log scale' : 'Strength (MPa), log scale'}
          xTicks={xTicks} xTickLabels={['500','1000','2000','5000','10 000']} lastTickOffset={10} yTicks={yTicks} yTickLabels={properties} height={300}
          series={guide.length ? [{ data: guide, tone: tone.amber, dash: '6 4', name: 'Guide line, constant index' }] : []}
          shortTicks points={points} overlay={(...axes) => materialNames(points, guide, ...axes)} />
      </PlotStage>
      <PlotStage formula={<>m / m<sub>steel</sub> = M<sub>steel</sub> / M</>} status={`Best: ${rowNames[top.id]}`} tone="primary" captionLeft="Ranked by the selected index" captionRight="Log scale, 1× = steel">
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
    <line x1={tip-3} y1={cy-rootHalf-4} x2={tip-3} y2={cy-half(1)} stroke={tone.muted} strokeWidth="1.4" />
    <Text x={tip} y={cy - rootHalf - 8} anchor="end" size={13.5} mono fill={tone.muted}>{`A₁ ${(taper * 1000).toFixed(0)} mm²`}</Text>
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
  const uniform = taper === 1;
  const errorPercent = item => item.error * 100;
  const signed = (item, digits) => {
    const value = errorPercent(item);
    if (Math.abs(value) < 5e-6) return (0).toFixed(digits);
    return Math.abs(value) < 0.5 * 10 ** -digits ? significant(value) : value.toFixed(digits);
  };
  const error = Math.abs(errorPercent(result));
  const errorCurve = uniform ? [] : refinement.map(n => [Math.log2(n), Math.log10(Math.abs(errorPercent(setup(n))))]);
  const topDisplacement = Math.max(result.exactTip * 1000, 1e-6);
  const logMin = uniform ? 0 : Math.floor(errorCurve.at(-1)[1]);
  const errorTicks = uniform ? [] : Array.from({length: 1 + Math.ceil(errorCurve[0][1]) - logMin}, (_, i) => logMin + i);
  const change = Math.abs(100 * (setup(elements * 2).tip / result.tip - 1));
  const firstElementStress = result.stresses[0] / 1e6;
  const exactMidpointStress = result.exactStress(result.nodes[1] / 2) / 1e6;
  const exactRootStress = result.exactStress(0) / 1e6;
  const size = 1 / elements;
  const stressSteps = result.stresses.flatMap((value, index) => [[index * size, value / 1e6], [(index + 1) * size, value / 1e6]]);
  const exactStress = Array.from({ length: 41 }, (_, i) => [i / 40, result.exactStress(i / 40) / 1e6]);
  const stressTicks = niceTicks(0, result.exactStress(1) / 1e6 * 1.08, 4);
  const rows = refinement.map(count => {
    const item = setup(count);
    return [count, (item.tip * 1000).toFixed(5), signed(item, 4)];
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
      ['Signed tip error', `${signed(result, 3)}%`, errorTone],
      ['First element stress (constant)', `${firstElementStress.toFixed(1)} MPa`],
      ['Exact stress at first element midpoint', `${exactMidpointStress.toFixed(1)} MPa`],
      ['Exact stress at fixed root', `${exactRootStress.toFixed(1)} MPa`],
    ]}
    takeaway={uniform ? 'One element is already exact because the stress is the same everywhere.'
      : error > 1 ? `This mesh is still too coarse. The tip error is ${error.toFixed(2)}%. Double the elements.`
      : `Doubling the mesh now changes the tip movement by only ${significant(change)}%, so the answer has settled for a 1% tolerance.`}
    notes={['Read the ticks as the vertical scales adjust to the load and taper. One-dimensional steel bar, 1 m long and 1000 mm² at the root, with E = 200 GPa. The area tapers linearly. For this tip-loaded bar each element carries the same force and uses its midpoint area, so its constant stress equals the exact stress there. The exact root stress uses the root area. On the log plot, equal horizontal steps double the element count. Near the fine end, each step reduces the absolute tip error by about four. The change on doubling uses a separate calculation with twice as many elements. The readout and table show signed error, with negative values indicating that the mesh underestimates tip displacement.']}
    table={{ summary: 'Inspect convergence table', caption: 'Tip displacement and error at 1 to 32 elements', columns: ['Elements', 'FE tip (mm)', 'Signed error (%)'], rows }}>
    <PlotStage formula={<>k<sub>e</sub> = E·A<sub>e</sub> / ℓ<sub>e</sub> · K u = f</>} status={`${elements} ${elements === 1 ? 'element' : 'elements'}`} captionLeft="Mesh of the bar" captionRight={elements === 1 || taper === 1 ? 'One stress throughout' : 'Stress rises towards the tip'}>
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
      <PlotStage formula={<>σ<sub>e</sub> = F / A(midpoint)</>} status={`root ${exactRootStress.toFixed(1)} MPa`} captionLeft="Stress along the bar" captionRight="Steps: one value per element">
        <LabPlot label={`Axial stress along the bar. Each of the ${elements} elements carries one constant stress, drawn as a step. The exact stress is ${exactRootStress.toFixed(1)} megapascals at the root and ${(result.exactStress(1) / 1e6).toFixed(1)} at the tip.`}
          xLabel="Distance from the fixed root (m)" yLabel="Axial stress (MPa)" xTicks={[0, 0.25, 0.5, 0.75, 1]} compactXTicks={[0, 0.5, 1]} yTicks={stressTicks} height={240}
          series={[{ data: exactStress, tone: tone.teal, dash: '6 4', name: 'Exact stress' }, { data: stressSteps, tone: tone.amber, name: 'Element stress' }]} />
      </PlotStage>
    </DualStage>
    <PlotStage formula="Absolute tip error" status={`Signed error ${signed(result,3)}%`} tone={errorTone} captionLeft="Convergence of the tip displacement" captionRight={uniform?'Uniform bar':'Amber diamond · current mesh'}>
      {uniform ? <p className="lab-caption mech-stage-message">No error to plot</p> :
      <LabPlot label={`Absolute tip displacement error in percent against element count. Both axes are logarithmic. With ${elements} elements the error is ${significant(error,5)} percent.`}
        xLabel="Elements, log scale" yLabel="Tip error (%), log scale" xTicks={refinement.map(Math.log2)} xTickLabels={refinement}
        yTicks={errorTicks} yTickLabels={errorTicks.map(n=>n >= -2 ? String(10**n) : '10⁻'+'⁰¹²³⁴⁵⁶⁷⁸⁹'[-n])} height={242}
        series={[{ data: errorCurve, tone: tone.blue, name: 'Absolute tip error' }]}
        extraLegend={[['×2 elements · error ÷ about 4', tone.teal, 'dashed']]}
        overlay={(x,y)=><>
          <path d={`M${x(3)} ${y(errorCurve[3][1])}H${x(4)}V${y(errorCurve[4][1])}`} fill="none" stroke={tone.teal} strokeWidth="2" strokeDasharray="4 3" />
        </>}
        points={[{ x: Math.log2(elements), y: Math.log10(error), tone: tone.amber, shape: 'diamond' }]} />}
    </PlotStage>
  </MechLab>;
}
