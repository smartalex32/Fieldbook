import React, { useState } from 'react';
import { color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { materials } from '../content/materials-data.js';
import LabPlot, { DataTable, niceTicks, significant } from './LabPlot.jsx';
import { beamSummary, planeStress, sectionProperties, sections, strainEnergyDensity, tensileCurve, tensileState, trueCurve } from './models.js';

const labMaterials = ['a36', 'al6061', 'ti64', 'alumina'];

// Uniaxial tension: engineering and true curves, the 0.2% offset line and the elastic unloading path.
export function StressStrainLab({ material: initialMaterial = 'a36', strain: initialStrain = 0.002, showTrue: initialTrue = true, showUnload: initialUnload = true }) {
  const [materialId, setMaterialId] = useState(initialMaterial);
  const [strain, setStrain] = useState(initialStrain);
  const [showTrue, setShowTrue] = useState(initialTrue);
  const [showOffset, setShowOffset] = useState(initialUnload);
  const material = materials[materialId];
  const maximum = material.fractureStrain;
  const steps = Math.ceil(maximum / (material.ductile ? 0.001 : 0.00001));
  const sliderValue = Math.min(steps, Math.round(strain / maximum * steps));
  const applied = sliderValue / steps * maximum;
  const state = tensileState(material, applied);
  const curve = tensileCurve(material, 200).map(([u, v]) => [u * 100, v]);
  const modulusMPa = material.modulus * 1000;
  const proofStrain = material.ductile ? material.yield / modulusMPa + 0.002 : null;
  if (material.ductile) {
    curve.push([proofStrain * 100, material.yield], [material.uniformStrain * 100, material.tensile]);
    curve.sort(([left], [right]) => left - right);
  }
  const topStress = Math.max(...curve.map(point => point[1]));
  const xTicks = niceTicks(0, maximum * 100, 5);
  const yTicks = niceTicks(0, topStress * 1.05, 5);
  const series = [{ data: curve, tone: color.lime, name: 'Engineering curve' }];
  if (showTrue && material.ductile) series.push({ data: trueCurve(material).map(([u, v]) => [u * 100, v]), tone: color.teal, dash: '6 4', name: 'True curve to necking' });
  if (showOffset && material.ductile) {
    const end = yTicks.at(-1);
    series.push({ data: [[0.2, 0], [0.2 + end / modulusMPa * 100, end]], tone: color.blue, dash: '2 3', name: '0.2% offset line' });
  }
  if (showOffset && state.regime !== 'Fractured' && state.plasticStrain > 1e-4) {
    series.push({ data: [[applied * 100, state.stress], [state.plasticStrain * 100, 0]], tone: color.amber, dash: '8 3 2 3', name: 'Elastic unloading path' });
  }
  const energy = strainEnergyDensity(material, applied);
  const rows = labMaterials.map(id => {
    const item = materials[id];
    return [item.name, item.modulus, item.ductile ? item.yield : '—', item.tensile, (item.fractureStrain * 100).toFixed(item.ductile ? 0 : 3) + '%', significant(strainEnergyDensity(item, item.fractureStrain), 3)];
  });
  return <div className="extra-lab mech-lab">
    <label className="lab-control">
      <span>Material</span>
      <select value={materialId} onChange={event => setMaterialId(event.target.value)}>
        {labMaterials.map(id => <option key={id} value={id}>{materials[id].name}</option>)}
      </select>
    </label>
    <Slider name="Applied engineering strain" value={sliderValue} min={0} max={steps} step={1}
      onChange={value => setStrain(value / steps * maximum)}
      format={value => (value / steps * maximum * 100).toFixed(material.ductile ? 1 : 3) + '%'} />
    <label className="lab-toggle"><input type="checkbox" checked={material.ductile && showTrue} disabled={!material.ductile} onChange={event => setShowTrue(event.target.checked)} /> Overlay true stress–strain up to necking</label>
    <label className="lab-toggle"><input type="checkbox" checked={material.ductile && showOffset} disabled={!material.ductile} onChange={event => setShowOffset(event.target.checked)} /> Show the 0.2% offset line and the unloading path</label>
    <LabPlot label={`Stress against strain for ${material.name}. Engineering stress is ${significant(state.stress)} megapascals at the selected strain of ${(applied * 100).toFixed(2)} percent. Loading state: ${state.regime}.`}
      xLabel="Strain (%)" yLabel="Stress (MPa)" xTicks={xTicks} compactXTicks={xTicks.filter((_, index) => index % 2 === 0)} yTicks={yTicks}
      series={series} points={[{ x: applied * 100, y: state.stress, tone: color.amber, shape: 'diamond' }]} />
    <Metrics items={[
      ['Young’s modulus E', `${material.modulus} GPa`],
      ['Current stress σ', `${significant(state.stress)} MPa`],
      ['0.2% proof point', proofStrain === null ? 'Brittle preset' : `${material.yield} MPa at ${(proofStrain * 100).toFixed(3)}% strain`],
      ['Permanent strain εp', state.regime === 'Fractured' ? 'Unloading unavailable after fracture' : `${(state.plasticStrain * 100).toFixed(2)}%`],
      ['Strain energy density', `${significant(energy)} MJ/m³`],
      ['Loading state', state.regime],
    ]} />
    <p className="lab-caption">Synthetic curves use representative stiffness and strength values and illustrative fracture strains. In the smooth ductile curves, some permanent set can develop before the 0.2% proof point. At the proof point the unloading line leaves 0.2% permanent strain. The alumina flexural strength serves as a proxy for the brittle tensile endpoint. Each endpoint shows the last stress before separation.</p>
    <DataTable summary="Inspect material benchmark table" caption="Benchmark values for the four lab materials"
      columns={['Material', 'E (GPa)', 'σy (MPa)', 'σu (MPa)', 'Fracture strain', 'Toughness (MJ/m³)']} rows={rows} />
  </div>;
}

const loadCases = {
  'ss-point': 'Simple span · point load',
  'ss-uniform': 'Simple span · uniform load',
  'cantilever-point': 'Cantilever · tip load',
  'cantilever-uniform': 'Cantilever · uniform load',
};

const beamMaterials = {
  steel: { name: 'Steel', modulus: 200, yield: 250 },
  aluminium: { name: '6061-T6 aluminium', modulus: 69, yield: 276 },
};

function BeamSchematic({ kind, position, probe }) {
  const left = 50;
  const right = 510;
  const cantilever = kind.startsWith('cantilever');
  const at = fraction => left + (right - left) * fraction;
  const arrow = x => <g key={x}><line x1={x} x2={x} y1="10" y2="40" stroke={color.amber} strokeWidth="3" /><path d={`M${x - 6} 34L${x} 46L${x + 6} 34Z`} fill={color.amber} /></g>;
  const loadX = kind === 'ss-point' ? at(position) : cantilever ? at(1) : undefined;
  return <figure className="lab-figure extra-plot beam-schematic">
    <svg viewBox="0 0 560 100" role="img" aria-label={`Beam schematic: ${loadCases[kind]}. A vertical probe marks the position ${(probe * 100).toFixed(0)} percent along the span.`}>
      <line x1={left} x2={right} y1="50" y2="50" stroke={color.lime} strokeWidth="6" strokeLinecap="round" />
      {cantilever
        ? <path d={`M${left - 4} 22V80M${left - 14} 30l10 -8M${left - 14} 44l10 -8M${left - 14} 58l10 -8M${left - 14} 72l10 -8`} stroke={color.muted} strokeWidth="2.5" fill="none" />
        : <>
          <path d={`M${left} 53L${left - 12} 76H${left + 12}Z`} fill="none" stroke={color.muted} strokeWidth="2.5" />
          <circle cx={right} cy="64" r="9" fill="none" stroke={color.muted} strokeWidth="2.5" />
        </>}
      {kind.endsWith('uniform')
        ? Array.from({ length: 9 }, (_, index) => arrow(at((index + 0.5) / 9))) : arrow(loadX)}
      <line x1={at(probe)} x2={at(probe)} y1="8" y2="92" stroke={color.blue} strokeWidth="2" strokeDasharray="5 4" />
      <text x={Math.min(at(probe) + 6, 470)} y="92" className="plot-label">probe</text>
    </svg>
  </figure>;
}

// Euler–Bernoulli beam: shear, moment and deflection along the span, with the peak stress for one section.
export function BeamLab({ kind: initialKind = 'ss-point', section: initialSection = 'square', material: initialMaterial = 'steel' }) {
  const [kind, setKind] = useState(initialKind);
  const [shape, setShape] = useState(initialSection);
  const [materialId, setMaterialId] = useState(initialMaterial);
  const [span, setSpan] = useState(4);
  const [load, setLoad] = useState(10);
  const [position, setPosition] = useState(0.5);
  const [probe, setProbe] = useState(0.5);
  const section = sectionProperties(shape);
  const beamMaterial = beamMaterials[materialId];
  const summary = beamSummary({ kind, span, load, position, modulus: beamMaterial.modulus, inertia: section.inertia, section, yield: beamMaterial.yield });
  const count = 80;
  const stations = Array.from({ length: count + 1 }, (_, index) => span * index / count);
  const loadX = position * span;
  const shear = kind === 'ss-point'
    ? [[0, summary.shear(0)], [loadX, summary.shear(0)], [loadX, summary.shear(loadX)], [span, summary.shear(span)]]
    : stations.map(x => [x, summary.shear(x)]);
  const moment = stations.map(x => [x, summary.moment(x)]);
  const deflection = stations.map(x => [x, summary.deflection(x) * 1000]);
  const xTicks = [0, 1, 2, 3, 4].map(index => Number((span * index / 4).toFixed(3)));
  const range = data => {
    const values = data.map(point => point[1]);
    return niceTicks(Math.min(0, ...values) * 1.05, Math.max(0, ...values) * 1.05, 4);
  };
  const probeX = probe * span;
  const rows = Array.from({ length: 11 }, (_, index) => {
    const x = span * index / 10;
    const m = summary.moment(x);
    return [x.toFixed(2), summary.shear(x).toFixed(2), m.toFixed(2), (summary.deflection(x) * 1000).toFixed(2), (Math.abs(m) * 1000 * section.c / section.inertia / 1e6).toFixed(1)];
  });
  const common = { xLabel: 'Position x (m)', xTicks, compactXTicks: [xTicks[0], xTicks[2], xTicks[4]], vlines: [{ x: probeX, tone: color.blue }] };
  return <div className="extra-lab mech-lab">
    <div className="lab-selects">
      <label className="lab-control"><span>Support and load case</span>
        <select value={kind} onChange={event => setKind(event.target.value)}>
          {Object.entries(loadCases).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      <label className="lab-control"><span>Cross-section (equal area, {sections.square.area * 1e6} mm²)</span>
        <select value={shape} onChange={event => setShape(event.target.value)}>
          {Object.entries(sections).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}
        </select>
      </label>
      <label className="lab-control"><span>Material</span>
        <select value={materialId} onChange={event => setMaterialId(event.target.value)}>
          {Object.entries(beamMaterials).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}
        </select>
      </label>
    </div>
    <Slider name="Span L" value={span} min={1} max={6} step={0.5} onChange={setSpan} format={value => value.toFixed(1) + ' m'} />
    <Slider name={kind.endsWith('uniform') ? 'Total distributed load qL' : 'Point load P'} value={load} min={2} max={40} step={2} onChange={setLoad} format={value => value + ' kN'} />
    {kind === 'ss-point' && <Slider name="Load position a/L" value={position} min={0.1} max={0.9} step={0.05} onChange={setPosition} format={value => (value * span).toFixed(2) + ' m from the left'} />}
    <Slider name="Probe position x/L" value={probe} min={0} max={1} step={0.05} onChange={setProbe} format={value => (value * span).toFixed(2) + ' m'} />
    <BeamSchematic kind={kind} position={position} probe={probe} />
    <LabPlot label={`Shear force along the beam in kilonewtons. At the probe, ${summary.shear(probeX).toFixed(2)} kilonewtons.`} yLabel="Shear V (kN)" yTicks={range(shear)}
      series={[{ data: shear, tone: color.blue }]} {...common} />
    <LabPlot label={`Bending moment along the beam in kilonewton-metres. At the probe, ${summary.moment(probeX).toFixed(2)} kilonewton-metres. Maximum magnitude ${summary.maxMoment.toFixed(2)}.`} yLabel="Moment M (kN·m)" yTicks={range(moment)}
      series={[{ data: moment, tone: color.lime }]} {...common} />
    <LabPlot label={`Deflection along the beam in millimetres, downward positive. At the probe, ${(summary.deflection(probeX) * 1000).toFixed(2)} millimetres. Maximum ${summary.maxDeflectionMm.toFixed(2)}.`} yLabel="Deflection w (mm, down)" yTicks={range(deflection)}
      series={[{ data: deflection, tone: color.teal, dash: '6 4' }]} {...common} />
    <Metrics items={[
      ['Max |M|', `${summary.maxMoment.toFixed(2)} kN·m`],
      ['Max deflection |w|', `${summary.maxDeflectionMm.toFixed(2)} mm`],
      ['Peak bending stress σmax', `${summary.stress.toFixed(1)} MPa`],
      ['Preset modulus · yield', `${beamMaterial.modulus} GPa · ${beamMaterial.yield} MPa`],
      ['Factor of safety vs yield', Number.isFinite(summary.safetyFactor) ? summary.safetyFactor.toFixed(2) : '—'],
      ['Span ÷ max deflection', Number.isFinite(summary.spanRatio) ? Math.round(summary.spanRatio).toString() : '—'],
      ['At probe · shear, moment, deflection', `${summary.shear(probeX).toFixed(2)} kN, ${summary.moment(probeX).toFixed(2)} kN·m, ${(summary.deflection(probeX) * 1000).toFixed(2)} mm`],
    ]} />
    {(summary.safetyFactor <= 1 || summary.spanRatio < 20) && <p className="lab-caption">This load and section exceed the elastic or small-deflection assumptions. The plots show the linear extrapolation for comparison.</p>}
    <p className="lab-caption">Synthetic Euler–Bernoulli beam with a constant cross-section, linear elasticity and small deflections. The model omits self-weight, shear deformation and checks for buckling, joints and fatigue. The warning uses yield and a span/20 large-deflection flag for this exercise.</p>
    <DataTable summary="Inspect beam table at 11 stations" caption="Shear, moment, deflection and peak fibre stress at 11 stations"
      columns={['x (m)', 'V (kN)', 'M (kN·m)', 'w (mm)', 'σ (MPa)']} rows={rows} />
  </div>;
}

// A plane-stress element and its Mohr circle. Positive shear is plotted downward, as in most textbooks.
export function MohrLab() {
  const [sigmaX, setSigmaX] = useState(80);
  const [sigmaY, setSigmaY] = useState(-20);
  const [tau, setTau] = useState(40);
  const [theta, setTheta] = useState(0);
  const state = planeStress(sigmaX, sigmaY, tau, theta);
  const scale = 0.52;
  const cx = 150;
  const px = value => cx + value * scale;
  const py = value => 150 + value * scale;
  const ticks = [-200, -100, 0, 100, 200];
  const halo = { paintOrder: 'stroke', stroke: 'var(--chart-halo)', strokeWidth: 3, strokeLinejoin: 'round' };
  const labelText = (x, y, text) => <text x={x} y={y} fontSize="12" {...halo}>{text}</text>;
  const rows = [
    ['Centre (σx + σy)/2', state.centre.toFixed(2)], ['Radius', state.radius.toFixed(2)], ['σ1', state.sigma1.toFixed(2)], ['σ2', state.sigma2.toFixed(2)],
    ['τmax in plane', state.tauMax.toFixed(2)], ['Principal angle (°)', state.principalAngle?.toFixed(2) ?? 'Any angle'], ['σx′', state.sigmaXPrime.toFixed(2)],
    ['τx′y′', state.tauPrime.toFixed(2)], ['von Mises', state.vonMises.toFixed(2)], ['Tresca', state.tresca.toFixed(2)],
  ];
  return <div className="extra-lab mech-lab">
    <Slider name="Normal stress σx" value={sigmaX} min={-150} max={150} step={5} onChange={setSigmaX} format={value => value + ' MPa'} />
    <Slider name="Normal stress σy" value={sigmaY} min={-150} max={150} step={5} onChange={setSigmaY} format={value => value + ' MPa'} />
    <Slider name="Shear stress τxy" value={tau} min={-100} max={100} step={5} onChange={setTau} format={value => value + ' MPa'} />
    <Slider name="Element rotation θ (anticlockwise)" value={theta} min={-90} max={90} step={0.1} onChange={setTheta} format={value => value + '°'} />
    <figure className="lab-figure extra-plot mohr-plot" style={{ maxWidth: 440, margin: '0 auto', width: '100%' }}>
      <svg viewBox="0 0 300 300" role="img"
        aria-label={`Mohr's circle with centre ${state.centre.toFixed(1)} megapascals and radius ${state.radius.toFixed(1)}. Principal stresses ${state.sigma1.toFixed(1)} and ${state.sigma2.toFixed(1)} megapascals. Horizontal axis is normal stress and the vertical axis is shear stress, positive downward.`}>
        {ticks.map(tick => <g key={tick}>
          <line className="gridline" x1={px(tick)} x2={px(tick)} y1="14" y2="286" />
          <line className="gridline" y1={py(tick)} y2={py(tick)} x1="14" x2="286" />
          <text x={px(tick)} y="298" textAnchor="middle" fontSize="11">{tick}</text>
          <text x="12" y={py(tick) + 4} textAnchor="end" fontSize="11" transform="translate(14 0)">{tick}</text>
        </g>)}
        <line className="axisline" x1="14" x2="286" y1="150" y2="150" />
        <line className="axisline" x1={cx} x2={cx} y1="14" y2="286" />
        <circle cx={px(state.centre)} cy="150" r={state.radius * scale} fill="none" stroke={color.lime} strokeWidth="2.6" />
        <line x1={px(sigmaX)} y1={py(tau)} x2={px(sigmaY)} y2={py(-tau)} stroke={color.muted} strokeWidth="1.8" strokeDasharray="5 4" />
        <line x1={px(state.sigmaXPrime)} y1={py(state.tauPrime)} x2={px(state.sigmaYPrime)} y2={py(-state.tauPrime)} stroke={color.blue} strokeWidth="2.6" />
        <circle cx={px(sigmaX)} cy={py(tau)} r="5" fill={color.muted} />
        <rect x={px(sigmaY) - 5} y={py(-tau) - 5} width="10" height="10" fill={color.muted} />
        <circle cx={px(state.sigmaXPrime)} cy={py(state.tauPrime)} r="6" fill="none" stroke={color.blue} strokeWidth="2.6" />
        <rect x={px(state.sigmaYPrime) - 6} y={py(-state.tauPrime) - 6} width="12" height="12" fill="none" stroke={color.blue} strokeWidth="2.6" />
        <path d={`M${px(state.sigma1)} 142L${px(state.sigma1) + 7} 150L${px(state.sigma1)} 158L${px(state.sigma1) - 7} 150Z`} fill={color.teal} />
        <path d={`M${px(state.sigma2)} 142L${px(state.sigma2) + 7} 150L${px(state.sigma2)} 158L${px(state.sigma2) - 7} 150Z`} fill={color.teal} />
        {labelText(px(sigmaX) + 8, py(tau) - 8, 'X')}
        {labelText(px(sigmaY) + 8, py(-tau) + 16, 'Y')}
        {labelText(px(state.sigma1) + 6, 138, 'σ1')}
        {labelText(px(state.sigma2) - 22, 138, 'σ2')}
        <text x="292" y="146" textAnchor="end" fontSize="11">σ (MPa)</text>
        <text x={cx + 6} y="24" fontSize="11">τ (MPa, down)</text>
      </svg>
    </figure>
    <Metrics items={[
      ['Principal σ1, σ2', `${state.sigma1.toFixed(1)}, ${state.sigma2.toFixed(1)} MPa`],
      ['Principal angle θp', state.principalAngle === null ? 'Any angle' : `${state.principalAngle.toFixed(1)}°`],
      ['Max in-plane shear', `${state.tauMax.toFixed(1)} MPa`],
      ['Rotated (σx′, τx′y′)', `${state.sigmaXPrime.toFixed(1)}, ${state.tauPrime.toFixed(1)} MPa`],
      ['von Mises σvm (Tresca)', `${state.vonMises.toFixed(1)} (${state.tresca.toFixed(1)}) MPa`],
    ]} />
    <p className="lab-caption">Plane stress with no stress through the thickness, in a linear elastic isotropic material. The circle point X shows the x face and Y the y face. Rotating the element by θ turns the blue diameter by 2θ. The von Mises and Tresca values compare with a uniaxial yield strength of ductile metal. They do not predict brittle fracture.</p>
    <DataTable summary="Inspect stress transformation values" caption="Values behind the circle at the current inputs" columns={['Quantity', 'Value (MPa unless stated)']} rows={rows} />
  </div>;
}
