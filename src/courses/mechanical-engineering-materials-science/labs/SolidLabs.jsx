import React, { useId, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { materials } from '../content/materials-data.js';
import LabPlot, { niceTicks, significant } from './LabPlot.jsx';
import {
  ThetaArc, Arrow, ChipToggle, Dimension, DualStage, MechLab, PlaybackBar, PlotStage, Schematic, Select, Text,
  clamp, tone, useSweep,
} from './LabParts.jsx';
import { recovery } from '../figures/stress.jsx';
import { tensileControl, beamSummary, beamView, planeStress, sectionProperties, sections, strainEnergyDensity, tensileCurve, tensileState, trueCurve } from './models.js';

const labMaterials = ['a36', 'al6061', 'ti64', 'alumina'];
const gaugeMm = 50;

// ---------------------------------------------------------------- Tensile specimen

/** Top-edge half-widths along the specimen, with an optional neck centred in the gauge. */
function specimenOutline({ left, right, gaugeStart, gaugeEnd, cy, grip, gauge, neck }) {
  const middle = (gaugeStart + gaugeEnd) / 2;
  const half = x => {
    if (x <= gaugeStart - 22) return grip;
    if (x < gaugeStart) return gauge + (grip - gauge) * ((gaugeStart - x) / 22) ** 2;
    if (x >= gaugeEnd + 22) return grip;
    if (x > gaugeEnd) return gauge + (grip - gauge) * ((x - gaugeEnd) / 22) ** 2;
    return gauge * (1 - neck * Math.exp(-(((x - middle) / 13) ** 2)));
  };
  const xs = [];
  for (let x = left; x < right; x += 3) xs.push(x);
  xs.push(right);
  const top = xs.map(x => [x, cy - half(x)]);
  const bottom = xs.toReversed().map(x => [x, cy + half(x)]);
  return [...top, ...bottom].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

function Grip({ x, y, label, anchor }) {
  const id = useId().replace(/:/g, '');
  return <g>
    <defs>
      <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="6" stroke={tone.axis} strokeWidth="2" />
      </pattern>
    </defs>
    <rect x={x} y={y - 40} width="58" height="80" rx="4" fill={`url(#${id})`} stroke={tone.muted} strokeWidth="1.6" />
    <Text x={anchor === 'start' ? x : x + 58} y={y - 48} anchor={anchor} size={13.5} weight={550} fill={tone.muted}>{label}</Text>
  </g>;
}

function TensileSpecimen({ material, strain, maximum, state, showUnload }) {
  const cy = 108;
  const gaugeStart = 106;
  const restGauge = 124;
  const visualShare = 0.4;
  const magnification = visualShare / maximum;
  const stretch = strain * magnification;
  const unloadedStretch = state.plasticStrain * magnification;
  const gaugeEnd = gaugeStart + restGauge * (1 + stretch);
  const fractured = state.regime === 'Fractured';
  const necking = material.ductile && strain > material.uniformStrain
    ? 0.42 * clamp((strain - material.uniformStrain) / (material.fractureStrain - material.uniformStrain), 0, 1) : 0;
  const gauge = 14 / Math.sqrt(1 + stretch);
  const shape = { cy, grip: 25, gauge, neck: necking, gaugeStart };
  const gripLeft = 22;
  const gripRight = gaugeEnd + 26;
  const middle = (gaugeStart + gaugeEnd) / 2;
  const gap = fractured ? 7 : 0;
  const stressShare = clamp(state.stress / 900, 0, 1);
  const arrowLength = state.carriedStress === 0 ? 0 : 14 + stressShare * 30;
  const gaugeNow = gaugeMm * (1 + strain);
  const decimals = material.ductile ? 1 : 3;
  const label = `Tensile specimen of ${material.name} held between a fixed grip and a moving crosshead. The 50 millimetre gauge length is now ${gaugeNow.toFixed(decimals)} millimetres at ${(strain * 100).toFixed(2)} percent strain, carrying ${significant(state.carriedStress)} megapascals.${necking > 0 ? ' A neck has formed in the middle of the gauge.' : ''}${fractured ? ' The specimen has fractured.' : ''} Elongation is drawn ${Math.round(magnification)} times larger than scale.`;
  return <Schematic width={400} height={226} label={label}>
    {fractured ? <>
      <polygon points={specimenOutline({ ...shape, left: 30, right: middle - gap, gaugeEnd })} fill={tone.cyan} fillOpacity="0.16" stroke={tone.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points={specimenOutline({ ...shape, left: middle + gap, right: gripRight + 50, gaugeEnd })} fill={tone.cyan} fillOpacity="0.16" stroke={tone.ink} strokeWidth="1.8" strokeLinejoin="round" />
      <path d={material.ductile
        ? `M${middle - gap} ${cy - gauge * (1 - necking)}l-4 ${gauge * (1 - necking)}l4 ${gauge * (1 - necking)}M${middle + gap} ${cy - gauge * (1 - necking)}l-4 ${gauge * (1 - necking)}l4 ${gauge * (1 - necking)}`
        : `M${middle - gap} ${cy - gauge}l3 6l-3 6l3 6l-3 6M${middle + gap} ${cy - gauge}l3 6l-3 6l3 6l-3 6`}
      fill="none" stroke={tone.danger} strokeWidth="2.2" />
      <Text x={middle} y={cy + 46} anchor="middle" fill={tone.danger}>{material.ductile ? 'cup-and-cone fracture' : 'flat brittle fracture'}</Text>
    </> : <>
      {showUnload && unloadedStretch * restGauge > 1.5 && <polygon
        points={specimenOutline({ ...shape, gauge: 14 / Math.sqrt(1 + unloadedStretch), neck: necking, left: 30, right: gaugeStart + restGauge * (1 + unloadedStretch) + 76, gaugeEnd: gaugeStart + restGauge * (1 + unloadedStretch) })}
        fill="none" stroke={tone.amber} strokeWidth="1.6" strokeDasharray="8 3 2 3" />}
      <polygon points={specimenOutline({ ...shape, left: 30, right: gripRight + 50, gaugeEnd })} fill={tone.cyan} fillOpacity="0.16" stroke={tone.ink} strokeWidth="1.8" strokeLinejoin="round" />
      {necking > 0.02 && <Text x={middle} y={cy + 46} anchor="middle" fill={tone.signal}>neck: local narrowing</Text>}
    </>}
    <Grip x={gripLeft} y={cy} label="fixed grip" anchor="start" />
    <Grip x={gripRight} y={cy} label="crosshead" anchor="end" />
    {[gaugeStart, gaugeEnd].map(x => <path key={x} d={`M${x} ${cy - 28}l-5 -9h10z`} fill={tone.violet} />)}
    <Dimension x1={gaugeStart} y1={cy - 40} x2={gaugeEnd} y2={cy - 40} offset={0} color={tone.violet} label="" />
    <Text x={(gaugeStart + gaugeEnd) / 2} y={cy - 50} anchor="middle" mono fill={tone.violet}>{`gauge ${gaugeNow.toFixed(decimals)} mm`}</Text>
    {arrowLength > 0 && <>
      <Arrow x1={gripLeft + 6} y1={cy + 58} x2={gripLeft + 6 - arrowLength * 0.5} y2={cy + 58} color={tone.amber} width={2.6} head={9} />
      <Arrow x1={gripRight + 52} y1={cy + 58} x2={Math.min(396, gripRight + 52 + arrowLength * 0.5)} y2={cy + 58} color={tone.amber} width={2.6} head={9} />
    </>}
    <Text x={200} y={196} anchor="middle" mono>{`σ = F/A₀ = ${significant(state.carriedStress)} MPa`}</Text>
    <Text x={200} y={216} anchor="middle" size={13.5} weight={500} fill={tone.muted}>{`stretch drawn ×${Math.round(magnification)} · ε = ${(strain * 100).toFixed(3)}%`}</Text>
  </Schematic>;
}

// Uniaxial tension: engineering and true curves, the 0.2% offset line and the elastic unloading path.
export function StressStrainLab({ material: initialMaterial = 'a36', strain: initialStrain = 0.002, showTrue: initialTrue = true, showUnload: initialUnload = true }) {
  const [materialId, setMaterialId] = useState(initialMaterial);
  const [strain, setStrain] = useState(initialStrain);
  const [showTrue, setShowTrue] = useState(initialTrue);
  const [showOffset, setShowOffset] = useState(initialUnload);
  const material = materials[materialId];
  const { maximum, steps, sliderValue, fromStep, applied } = tensileControl(material, strain);
  const playback = useSweep({ value: Math.min(strain, maximum), setValue: setStrain, from: 0, to: maximum, seconds: 8, steps: 12 });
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
  const yTicks = niceTicks(0, topStress * (1 + (material.uniformStrain ?? 0)), 5);
  const series = [{ data: curve, tone: tone.lime, name: 'Engineering curve' }];
  if (showTrue && material.ductile) series.push({ data: trueCurve(material).map(([u, v]) => [u * 100, v]), tone: tone.teal, dash: '6 4', name: 'True curve to necking' });
  if (showOffset && material.ductile) {
    const end = yTicks.at(-1);
    series.push({ data: [[0.2, 0], [0.2 + end / modulusMPa * 100, end]], tone: tone.blue, dash: '2 3', name: '0.2% offset line' });
  }
  if (showOffset && state.regime !== 'Fractured' && state.plasticStrain > 1e-4) {
    series.push({ data: [[applied * 100, state.stress], [state.plasticStrain * 100, 0]], tone: tone.amber, dash: '8 3 2 3', name: 'Elastic unloading path' });
  }
  const energy = strainEnergyDensity(material, applied);
  const rows = labMaterials.map(id => {
    const item = materials[id];
    return [item.name, item.modulus, item.ductile ? item.yield : '—', item.tensile, (item.fractureStrain * 100).toFixed(item.ductile ? 0 : 3) + '%', significant(strainEnergyDensity(item, item.fractureStrain), 3)];
  });
  const fractured = state.regime === 'Fractured';
  const statusTone = fractured ? 'danger' : state.regime.startsWith('At or above') ? 'signal' : 'success';
  const stage = fractured ? 'Fractured' : material.ductile && applied > material.uniformStrain ? 'Necking'
    : state.regime.startsWith('At or above') ? 'Plastic' : material.ductile ? 'Below proof' : 'Elastic';
  const keyPoints = material.ductile ? [
    { x: proofStrain * 100, y: material.yield, tone: tone.blue, shape: 'circle', hollow: true, description: '0.2% proof stress' },
    { x: material.uniformStrain * 100, y: material.tensile, tone: tone.lime, shape: 'square', hollow: true, description: 'Peak engineering stress' },
  ] : [];
  return <MechLab
    controls={<>
      <Select name="Material" value={materialId} onChange={setMaterialId} choices={labMaterials.map(id => [id, materials[id].name])} />
      <Slider name="Applied engineering strain" value={sliderValue} min={0} max={steps} step={1}
        onChange={value => setStrain(fromStep(value))}
        format={value => (fromStep(value) * 100).toFixed(3) + '%'} />
      <div className="mech-wide mech-chips">
        <ChipToggle label="Overlay true stress–strain up to necking" checked={material.ductile && showTrue} disabled={!material.ductile} onChange={setShowTrue} />
        <ChipToggle label="Show the 0.2% offset line and the unloading path" checked={material.ductile && showOffset} disabled={!material.ductile} onChange={setShowOffset} />
      </div>
    </>}
    metrics={[
      ['Young’s modulus E', `${material.modulus} GPa`],
      ['Current stress', `${significant(state.carriedStress)} MPa`],
      ['0.2% proof point', proofStrain === null ? 'Brittle preset' : `${material.yield} MPa at ${(proofStrain * 100).toFixed(3)}% strain`],
      ['Permanent strain', fractured ? 'Unloading unavailable after fracture' : `${(state.plasticStrain * 100).toFixed(2)}%`],
      ['Strain energy density', `${significant(energy)} MJ/m³`],
      ['Loading state', stage === 'Necking' ? 'Past the peak, necking' : state.regime, statusTone],
    ]}
    takeaway={fractured ? 'The specimen has broken. The grips carry no force. The curve ends at the last stress before separation.'
      : !material.ductile ? 'The ceramic is still elastic. Release now and it returns to its original length.'
      : `At ${(applied*100).toFixed(3)}% strain, release recovers ${((applied-state.plasticStrain)*100).toFixed(3)} percentage points and leaves ${(100*state.plasticStrain).toFixed(3)}%. ` +
        (stage==='Necking' ? 'A neck is forming. The engineering stress has fallen from its peak.' : stage==='Plastic' ? 'The metal has reached or passed the proof stress.' : 'This is below the proof point. The smooth curve can already leave a small set.')}
    notes={[
      'Plot limits follow the chosen material. Synthetic curves use representative stiffness and strength values and illustrative fracture strains. In the smooth ductile curves, some permanent set can develop before the 0.2% proof point. At the proof point the unloading line leaves 0.2% permanent strain. The alumina flexural strength serves as a proxy for the brittle tensile endpoint. Each endpoint shows the last stress before separation.',
      'The specimen has a 50 mm gauge length. Its stretch and neck are exaggerated so they can be seen; the dashed outline shows the length left after elastic unloading.',
    ]}
    table={{ summary: 'Inspect material benchmark table', caption: 'Benchmark values for the four lab materials',
      columns: ['Material', 'E (GPa)', 'σy (MPa)', 'σu (MPa)', 'Fracture strain', 'Toughness (MJ/m³)'], rows }}>
    <DualStage>
      <PlotStage formula="σ = F/A₀ · ε = ΔL/L₀" status={stage} tone={statusTone} captionLeft="Specimen and grips, side view" captionRight="Stretch exaggerated">
        <TensileSpecimen material={material} strain={applied} maximum={maximum} state={state} showUnload={showOffset && material.ductile} />
        <div className="mech-stage-foot">
          <PlaybackBar playing={playback.playing} onTogglePlay={playback.toggle} onStep={playback.step} onReset={playback.reset}
            stepLabel="Stretch" readout={`Run the test · ε ${(applied * 100).toFixed(3)}%`} />
        </div>
      </PlotStage>
      <PlotStage formula={material.ductile ? <>σ<sub>true</sub> = σ(1 + ε) to necking</> : 'σ = Eε until fracture'} status={`${fractured ? 'Last intact: ' : ''}${significant(state.stress)} MPa`} tone={statusTone}
        captionLeft={material.ductile ? 'Engineering stress against strain · circle at proof, square at peak' : 'Engineering stress against strain'} captionRight={material.name}>
        <LabPlot label={`Stress against strain for ${material.name}. ${fractured ? 'The last intact stress was' : 'Engineering stress is'} ${significant(state.stress)} megapascals at the selected strain of ${(applied * 100).toFixed(3)} percent. Loading state: ${stage}.`}
          xLabel="Strain (%)" yLabel="Stress (MPa)" xTicks={xTicks} compactXTicks={xTicks.filter((_, index) => index % 2 === 0)} yTicks={yTicks}
          series={series} points={[...keyPoints, { x: applied * 100, y: state.stress, tone: tone.amber, shape: 'diamond' }]} />
      </PlotStage>
    </DualStage>
    {showOffset && material.ductile && !fractured && applied > .005 && state.plasticStrain>0 && <PlotStage formula="Unloading · enlarged" status={material.name}>
      <Schematic width={400} height={321} label={`On release ${(state.plasticStrain*100).toFixed(3)}% stays and ${((applied-state.plasticStrain)*100).toFixed(3)} percentage points spring back.`}>{recovery(applied,state)}</Schematic>
    </PlotStage>}
    {showOffset && materialId === 'a36' && applied <= 0.005 && <PlotStage formula="First 0.5% of strain · enlarged" status={`Set ${(state.plasticStrain * 100).toFixed(3)}%`}>
      <LabPlot label="A36 proof construction and current unloading intercept on a magnified strain axis"
        xLabel="Strain (%)" yLabel="Stress (MPa)" xTicks={[0, 0.2, 0.325, 0.5]} yTicks={[0, 100, 200, 300]}
        series={[
          { data: Array.from({length:101}, (_, i) => [i / 200, tensileState(material, i / 20000).stress]), tone: tone.lime, name: 'Loading' },
          { data: [[0.2, 0], [0.35, 300]], tone: tone.blue, dash: '3 4', name: 'Proof line' },
          { data: [[applied * 100, state.stress], [state.plasticStrain * 100, 0]], tone: tone.amber, dash: '8 4', name: 'Unloading' },
        ]} points={[{x: state.plasticStrain * 100, y: 0, tone: tone.amber, shape: 'diamond'}]} />
    </PlotStage>}
  </MechLab>;
}

// ---------------------------------------------------------------- Beam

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

const startingSection = sectionProperties('wide');
const baseline = beamSummary({
  kind: 'ss-point', span: 4, load: 10, position: 0.5, modulus: beamMaterials.steel.modulus,
  inertia: startingSection.inertia, section: startingSection, yield: beamMaterials.steel.yield,
});
const startingCurve = Array.from({ length: 81 }, (_, j) => [j / 20, baseline.deflection(j / 20) * 1000]);
const startingSag = baseline.maxDeflectionMm.toFixed(2);

function Hatch({ id }) {
  return <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <line x1="0" y1="0" x2="0" y2="6" stroke={tone.axis} strokeWidth="2" />
  </pattern>;
}

function BeamElevation({ kind, span, load, position, probe, summary, view, reference }) {
  const hatch = useId().replace(/:/g, '');
  const left = 44;
  const along = x => left + 312 * x / view.extent;
  const right = along(span);
  const y0 = 92;
  const cantilever = kind.startsWith('cantilever');
  const uniform = kind.endsWith('uniform');
  const at = fraction => left + (right - left) * fraction;
  const level = mm => y0 + 120 * mm / view.depth;
  const sag = x => level(summary.deflection(x) * 1000);
  const magnification = (120 / view.depth) / (312 / (view.extent * 1000));
  const scaleText = (view.rescaled ? 'Sag rescaled' : 'Fixed sag scale') + ' · 0–' + view.depth + ' mm · drawn ×' + significant(magnification);
  const shape = Array.from({ length: 49 }, (_, index) => {
    const x = span * index / 48;
    return `${at(index / 48).toFixed(1)},${sag(x).toFixed(1)}`;
  }).join(' ');
  const loadFraction = kind === 'ss-point' ? position : 1;
  const [reactionA, reactionB] = summary.reactions;
  const fixedMoment = cantilever ? Math.abs(summary.moment(0)) : 0;
  const probeX = at(probe);
  const label = `Beam elevation: ${loadCases[kind]}, ${span.toFixed(1)} metre span, ${load} kilonewton ${uniform ? 'total distributed load' : 'load'}. Reactions ${reactionA.toFixed(2)}${cantilever ? ` kilonewtons and a fixed-end moment of ${fixedMoment.toFixed(2)} kilonewton-metres` : ` and ${reactionB.toFixed(2)} kilonewtons`}. ${scaleText}. The probe is at ${(probe * span).toFixed(2)} metres.${reference.length ? ' Dashed curve shows the starting 4 metre span.' : ''}`;
  return <Schematic width={400} height={334} label={label}>
    <defs><Hatch id={hatch} /></defs>
    <line x1={left} x2={right} y1={y0} y2={y0} stroke={tone.muted} strokeWidth="1.4" strokeDasharray="5 4" />
    {reference.length > 0 && <polyline points={reference.map(([x, mm]) => [along(x), level(mm)].join(',')).join(' ')} fill="none" stroke={tone.muted} strokeWidth="3" strokeDasharray="6 4" />}
    <polyline points={shape} fill="none" stroke={tone.lime} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    {cantilever ? <>
      <rect x={left - 16} y={y0 - 44} width="16" height="88" fill={`url(#${hatch})`} stroke={tone.muted} strokeWidth="1.4" />
      <line x1={left} x2={left} y1={y0 - 44} y2={y0 + 44} stroke={tone.ink} strokeWidth="2" />
    </> : <>
      <path d={`M${left} ${y0 + 5}l-12 22h24z`} fill={tone.plot} stroke={tone.muted} strokeWidth="2" />
      <line x1={left - 18} x2={left + 18} y1={y0 + 30} y2={y0 + 30} stroke={tone.muted} strokeWidth="2" />
      <path d={`M${right} ${y0 + 5}l-12 18h24z`} fill={tone.plot} stroke={tone.muted} strokeWidth="2" />
      <circle cx={right - 7} cy={y0 + 27} r="3.5" fill="none" stroke={tone.muted} strokeWidth="1.6" />
      <circle cx={right + 7} cy={y0 + 27} r="3.5" fill="none" stroke={tone.muted} strokeWidth="1.6" />
    </>}
    {uniform ? <>
      <line x1={left} x2={right} y1={y0 - 42} y2={y0 - 42} stroke={tone.amber} strokeWidth="2" />
      {Array.from({ length: 9 }, (_, index) => {
        const fraction = (index + 0.5) / 9;
        return <Arrow key={index} x1={at(fraction)} y1={y0 - 42} x2={at(fraction)} y2={sag(span * fraction) - 7} color={tone.amber} width={2} head={7} />;
      })}
      <Text x={at(0.5)} y={y0 - 50} anchor="middle" mono fill={tone.signal}>{`q = ${(load / span).toFixed(2)} kN/m`}</Text>
    </> : <>
      <Arrow x1={at(loadFraction)} y1={y0 - 50} x2={at(loadFraction)} y2={sag(span * loadFraction) - 6} color={tone.amber} width={3} head={10} />
      <Text x={clamp(at(loadFraction), 70, 330)} y={y0 - 56} anchor="middle" mono fill={tone.signal}>{`P = ${load} kN`}</Text>
    </>}
    <circle cx={probeX} cy={sag(probe * span)} r="5" fill={tone.blue} stroke={tone.plot} strokeWidth="1.5" />
    <line x1={probeX} x2={probeX} y1={sag(probe * span) + 5} y2={y0 + 130} stroke={tone.blue} strokeWidth="2" strokeDasharray="5 4" />
    <Text x={clamp(probeX, 70, 330)} y={y0 + 179} anchor="middle" size={14} mono fill={tone.blue}>{`probe ${(probe * span).toFixed(2)} m`}</Text>
    {cantilever ? <>
      <Arrow x1={left + 12} y1={y0 + 124} x2={left + 12} y2={y0 + 10} color={tone.teal} width={2.6} head={9} />
      <Text x={left + 20} y={y0 + 148} anchor="start" size={14} mono fill={tone.teal}>{`R ${reactionA.toFixed(2)} kN · M ${fixedMoment.toFixed(2)} kN·m`}</Text>
    </> : <>
      <Arrow x1={left} y1={y0 + 124} x2={left} y2={y0 + 36} color={tone.teal} width={2.6} head={9} />
      <Arrow x1={right} y1={y0 + 124} x2={right} y2={y0 + 36} color={tone.teal} width={2.6} head={9} />
      <Text x={left + 3} y={y0 + 148} anchor="middle" size={14} mono fill={tone.teal}>{`A ${reactionA.toFixed(2)} kN`}</Text>
      <Text x={Math.max(139, right)} y={y0 + 148} anchor="middle" size={14} mono fill={tone.teal}>{`B ${reactionB.toFixed(2)} kN`}</Text>
    </>}
    <Dimension x1={left} y1={315} x2={right} y2={315} offset={0} label="" />
    <Text x={(left+right)/2} y={307} anchor="middle" size={14} mono fill={tone.muted}>{`L = ${span.toFixed(1)} m`}</Text>
    <Text x={200} y={15} anchor="middle" size={13} weight={500} fill={tone.muted}>{scaleText}</Text>
  </Schematic>;
}

/** Equal-area cross-section drawn to scale, with the linear bending-stress profile at the probe. */
function SectionStress({ shape, section, moment, yieldStrength }) {
  const pxPerMm = 0.72;
  const cy = 120;
  const cx = 92;
  const depth = section.c * 2000;
  const top = cy - depth / 2 * pxPerMm;
  const bottom = cy + depth / 2 * pxPerMm;
  const outer = mm => mm * pxPerMm;
  let outline;
  if (shape === 'square') {
    const side = outer(Math.sqrt(sections.square.area) * 1000);
    outline = <rect x={cx - side / 2} y={cy - side / 2} width={side} height={side} fill={tone.lime} fillOpacity="0.3" stroke={tone.lime} strokeWidth="2" />;
  } else if (shape === 'box') {
    const side = outer(70);
    const inner = outer(Math.sqrt(0.07 ** 2 - sections.box.area) * 1000);
    outline = <path d={`M${cx - side / 2} ${cy - side / 2}h${side}v${side}h${-side}zM${cx - inner / 2} ${cy - inner / 2}v${inner}h${inner}v${-inner}z`}
      fill={tone.lime} fillOpacity="0.3" fillRule="evenodd" stroke={tone.lime} strokeWidth="2" />;
  } else {
    const w = outer(100);
    const f = outer(10);
    const web = outer(5);
    outline = <path d={`M${cx - w / 2} ${top}h${w}v${f}h${-(w - web) / 2}v${bottom - top - 2 * f}h${(w - web) / 2}v${f}h${-w}v${-f}h${(w - web) / 2}v${-(bottom - top - 2 * f)}h${-(w - web) / 2}z`}
      fill={tone.lime} fillOpacity="0.3" stroke={tone.lime} strokeWidth="2" />;
  }
  const peak = moment * 1000 * section.c / section.inertia / 1e6; // MPa, positive = tension at the bottom
  const base = 290;
  const scale = 82 / Math.max(yieldStrength, Math.abs(peak));
  const width = clamp(Math.abs(peak) * scale, 0, 100);
  const sign = Math.sign(peak) || 1;
  const topX = base - sign * width;
  const bottomX = base + sign * width;
  const over = Math.abs(peak) > yieldStrength;
  const fmt = value => `${value > 0 ? '+' : ''}${value.toFixed(1)}`;
  const label = `Cross-section drawn to scale, ${(depth).toFixed(0)} millimetres deep, with the bending stress profile at the probe. Stress varies linearly from ${fmt(-peak)} megapascals at the top to ${fmt(peak)} at the bottom, passing through zero at the neutral axis. Dashed lines mark the ${yieldStrength} megapascal yield strength.`;
  return <Schematic width={400} height={258} label={label}>
    <Text x={cx} y={20} anchor="middle" size={14} weight={550} fill={tone.muted}>section to scale</Text>
    {outline}
    <line x1={cx - 76} x2={base + 104} y1={cy} y2={cy} stroke={tone.muted} strokeWidth="1.3" strokeDasharray="6 4" />
    <Text x={164} y={cy - 6} anchor="middle" size={13} weight={500} fill={tone.muted}>neutral axis</Text>
    <Dimension x1={cx - 52} y1={top} x2={cx - 52} y2={bottom} offset={0} label="" />
    <Text x={cx} y={bottom + 18} anchor="middle" size={13.5} mono fill={tone.muted}>{`${depth.toFixed(0)} mm`}</Text>
    {[-1, 1].map(side => <line key={side} x1={base + side * yieldStrength * scale} x2={base + side * yieldStrength * scale} y1={top - 8} y2={bottom + 8}
      stroke={tone.danger} strokeWidth="1.4" strokeDasharray="3 3" />)}
    <line x1={base} x2={base} y1={top - 10} y2={bottom + 10} stroke={tone.ink} strokeWidth="1.6" />
    <polygon points={`${base},${cy} ${topX},${top} ${base},${top}`} fill={peak >= 0 ? tone.blue : tone.amber} fillOpacity="0.28" stroke={peak >= 0 ? tone.blue : tone.amber} strokeWidth="2" />
    <polygon points={`${base},${cy} ${bottomX},${bottom} ${base},${bottom}`} fill={peak >= 0 ? tone.amber : tone.blue} fillOpacity="0.28" stroke={peak >= 0 ? tone.amber : tone.blue} strokeWidth="2" />
    <Text x={base} y={top - 16} anchor="middle" size={14} mono fill={peak >= 0 ? tone.blue : tone.signal}>{`${fmt(-peak)} MPa ${peak >= 0 ? 'compression' : 'tension'}`}</Text>
    <Text x={base} y={bottom + 26} anchor="middle" size={14} mono fill={peak >= 0 ? tone.signal : tone.blue}>{`${fmt(peak)} MPa ${peak >= 0 ? 'tension' : 'compression'}`}</Text>
    <Text x={base} y={250} anchor="middle" size={13} weight={500} fill={tone.danger}>dashed red: ± yield strength</Text>
    {over && <Text x={94} y={250} anchor="middle" size={13.5} fill={tone.danger}>{(Math.abs(peak)/yieldStrength).toFixed(1)} × yield</Text>}
  </Schematic>;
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
  const playback = useSweep({ value: probe, setValue: value => setProbe(Math.round(value * 20) / 20), from: 0, to: 1, seconds: 6, steps: 20 });
  const section = sectionProperties(shape);
  const beamMaterial = beamMaterials[materialId];
  const summary = beamSummary({ kind, span, load, position, modulus: beamMaterial.modulus, inertia: section.inertia, section, yield: beamMaterial.yield });
  const compare = kind === 'ss-point' && position === 0.5 && shape === 'wide' && materialId === 'steel' && load === 10 && span <= 4;
  const view = beamView(span, summary.maxDeflectionMm);
  const reference = compare && span === 4 ? [] : startingCurve;
  const count = 80;
  const stations = Array.from({ length: count + 1 }, (_, index) => span * index / count);
  const loadX = position * span;
  const shear = kind === 'ss-point'
    ? [[0, summary.shear(0)], [loadX, summary.shear(0)], [loadX, summary.shear(loadX)], [span, summary.shear(span)]]
    : stations.map(x => [x, summary.shear(x)]);
  const moment = stations.map(x => [x, summary.moment(x)]);
  const deflection = stations.map(x => [x, summary.deflection(x) * 1000]);
  const { xTicks } = view;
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
  const outside = summary.safetyFactor <= 1 || summary.spanRatio < 20;
  const probePoint = (value, toneValue) => [{ x: probeX, y: value, tone: toneValue, shape: 'circle' }];
  const shearTicks = range(shear);
  const momentTicks = range(moment);
  const common = {
    xLabel: 'Position x (m)', xTicks, compactXTicks: [0, view.extent / 2, view.extent],
    yTickWidth: Math.max(...[...shearTicks, ...momentTicks, ...view.yTicks].map(tick => String(tick).length)),
    vlines: [{ x: probeX, tone: tone.blue }], height: 186,
  };
  return <MechLab
    controls={<>
      <Select name="Support and load case" value={kind} onChange={setKind} choices={Object.entries(loadCases)} />
      <Select name={`Cross-section (equal area, ${sections.square.area * 1e6} mm²)`} value={shape} onChange={setShape}
        choices={Object.entries(sections).map(([id, item]) => [id, item.name])} />
      <Select name="Material" value={materialId} onChange={setMaterialId} choices={Object.entries(beamMaterials).map(([id, item]) => [id, item.name])} />
      <Slider name="Span L" value={span} min={1} max={6} step={0.5} onChange={setSpan} format={value => value.toFixed(1) + ' m'} />
      <Slider name={kind.endsWith('uniform') ? 'Total distributed load qL' : 'Point load P'} value={load} min={2} max={40} step={2} onChange={setLoad} format={value => value + ' kN'} />
      {kind === 'ss-point' && <Slider name="Load position a/L" value={position} min={0.1} max={0.9} step={0.05} onChange={setPosition} format={value => (value * span).toFixed(2) + ' m from the left'} />}
      <Slider name="Probe position x/L" value={probe} min={0} max={1} step={0.05} onChange={value => setProbe(value)} format={value => (value * span).toFixed(2) + ' m'} />
    </>}
    metrics={[
      ['Max |M|', `${summary.maxMoment.toFixed(2)} kN·m`],
      ['Max deflection |w|', `${summary.maxDeflectionMm.toFixed(2)} mm`],
      ['Peak bending stress σmax', `${summary.stress.toFixed(1)} MPa`, summary.safetyFactor <= 1 ? 'danger' : undefined],
      ['Preset modulus · yield', `${beamMaterial.modulus} GPa · ${beamMaterial.yield} MPa`],
      ['Factor of safety vs yield', Number.isFinite(summary.safetyFactor) ? summary.safetyFactor.toFixed(2) : '—', summary.safetyFactor <= 1 ? 'danger' : summary.safetyFactor < 1.5 ? 'signal' : 'success'],
      ['Span ÷ max deflection', Number.isFinite(summary.spanRatio) ? Math.round(summary.spanRatio).toString() : '—', summary.spanRatio < 20 ? 'danger' : undefined],
      ['At probe · shear, moment, deflection', `${summary.shear(probeX).toFixed(2)} kN, ${summary.moment(probeX).toFixed(2)} kN·m, ${(summary.deflection(probeX) * 1000).toFixed(2)} mm`],
    ]}
    takeaway={(compare ? `The centre sags ${summary.maxDeflectionMm.toFixed(2)} mm. ` +
      (span===4 ? 'Halve the span to compare it with this starting shape.' : `At 4 m the same load gives ${startingSag} mm, ${significant((4/span)**3)} times as much. Sag grows with the cube of span.`) :
      `Peak sag is ${significant(summary.maxDeflectionMm)} mm at ${summary.maxDeflectionAt.toFixed(2)} m from the left.`) +
      (view.rescaled ? ' The sag would leave the frame, so both views now show 0–' + view.depth + ' mm.' : '') +
      ' A deeper section with material away from the neutral axis reduces stress and sag. Stiffer material reduces sag under the same force.'}
    notes={[
      summary.safetyFactor <= 1 && 'The peak stress reaches or exceeds the preset yield strength.',
      summary.spanRatio < 20 && 'The sag exceeds one twentieth of the span.',
      outside && 'These plots extend the linear calculation beyond its assumptions for comparison.',
      'Synthetic Euler–Bernoulli beam with a constant cross-section, linear elasticity and small deflections. The model omits self-weight, shear deformation and checks for buckling, joints and fatigue. The warning uses yield and a span/20 large-deflection flag for this exercise.',
    ]}
    table={{ summary: 'Inspect beam table at 11 stations', caption: 'Shear, moment, deflection and peak fibre stress at 11 stations',
      columns: ['x (m)', 'V (kN)', 'M (kN·m)', 'w (mm)', 'σ (MPa)'], rows }}>
    <DualStage>
      <PlotStage formula="w″ = −M/EI" status={outside ? 'Outside elastic model' : `FS ${Number.isFinite(summary.safetyFactor) ? summary.safetyFactor.toFixed(2) : '—'}`}
        tone={outside ? 'danger' : summary.safetyFactor < 1.5 ? 'signal' : 'success'} captionLeft="Elevation, loads and reactions" captionRight={(reference.length ? 'Dashed · ' : '') + '4 m start · ' + startingSag + ' mm'}>
        <BeamElevation kind={kind} span={span} load={load} position={position} probe={probe} summary={summary} view={view} reference={reference} />
        <div className="mech-stage-foot">
          <PlaybackBar playing={playback.playing} onTogglePlay={playback.toggle} onStep={playback.step} onReset={playback.reset}
            stepLabel="Move probe" readout={`Sweep the probe · x ${probeX.toFixed(2)} m`} />
        </div>
      </PlotStage>
      <PlotStage formula="σ = −M·y / I" status={`${Math.abs(summary.moment(probeX) * 1000 * section.c / section.inertia / 1e6).toFixed(1)} MPa at probe`}
        tone={summary.safetyFactor <= 1 ? 'danger' : 'primary'} captionLeft={`I = ${(section.inertia * 1e8).toFixed(0)} cm⁴ · c = ${(section.c * 1000).toFixed(0)} mm`} captionRight={beamMaterial.name}>
        <SectionStress shape={shape} section={section} moment={summary.moment(probeX)} yieldStrength={beamMaterial.yield} />
      </PlotStage>
    </DualStage>
    <PlotStage formula="dM/dx = V · dV/dx = −q" status={`x = ${probeX.toFixed(2)} m`} captionLeft={view.rescaled ? 'Sag rescaled to fit both curves. Dashed curve · 4 m start.' : 'Fixed sag scale. The dashed curve shows the starting shape after a change.'} captionRight="Deflection is positive downward">
      <div className="mech-stack">
        <LabPlot label={`Shear force along the beam in kilonewtons. At the probe, ${summary.shear(probeX).toFixed(2)} kilonewtons.`} yLabel="Shear V (kN)" yTicks={shearTicks}
          series={[{ data: shear, tone: tone.blue }]} points={probePoint(summary.shear(probeX), tone.blue)} {...common} />
        <LabPlot label={`Bending moment along the beam in kilonewton-metres. At the probe, ${summary.moment(probeX).toFixed(2)} kilonewton-metres. Maximum magnitude ${summary.maxMoment.toFixed(2)}.`} yLabel="Moment M (kN·m)" yTicks={momentTicks}
          series={[{ data: moment, tone: tone.lime }]} points={probePoint(summary.moment(probeX), tone.lime)} {...common} />
        <LabPlot label={`Deflection along the beam in millimetres, downward positive. At the probe, ${(summary.deflection(probeX) * 1000).toFixed(2)} millimetres. Maximum ${summary.maxDeflectionMm.toFixed(2)}.`} yLabel="Deflection w (mm, down)" yTicks={view.yTicks}
          series={[...(reference.length ?[{data:reference,tone:tone.muted,dash:'6 4'}]:[]),{ data: deflection, tone: tone.teal }]} points={probePoint(summary.deflection(probeX) * 1000, tone.teal)} {...common} />
      </div>
    </PlotStage>
  </MechLab>;
}

// ---------------------------------------------------------------- Plane stress

/** The stress element turned by θ, with face arrows scaled to the transformed stresses. */
function StressElement({ theta, sx, sy, txy }) {
  const cx = 200;
  const cy = 132;
  const half = 40;
  const radians = theta * Math.PI / 180;
  const c = Math.cos(radians);
  const s = Math.sin(radians);
  const ex = [c, -s];
  const ey = [-s, -c];
  const point = (u, v) => [cx + u * ex[0] + v * ey[0], cy + u * ex[1] + v * ey[1]];
  const corners = [point(-half, -half), point(half, -half), point(half, half), point(-half, half)];
  const length = value => 11 + Math.abs(value) / 250 * 26;
  const normal = (axis, sign, value, colour, name) => {
    if (Math.abs(value) < 0.5) return null;
    const dir = axis === 'x' ? ex : ey;
    const near = half + 13;
    const far = near + length(value);
    const a = [cx + dir[0] * sign * near, cy + dir[1] * sign * near];
    const b = [cx + dir[0] * sign * far, cy + dir[1] * sign * far];
    const [from, to] = value > 0 ? [a, b] : [b, a];
    const reach = far + 18;
    const anchor = Math.abs(dir[0]) < 0.5 ? 'middle' : dir[0] > 0 ? 'start' : 'end';
    const labelPoint = [cx + dir[0] * reach, cy + dir[1] * reach + 5];
    return <g key={axis + sign}>
      <Arrow x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={colour} width={2.6} head={9} />
      {sign > 0 && <Text x={labelPoint[0]} y={labelPoint[1]} anchor={anchor} size={14} mono fill={colour}>{`${name} ${value.toFixed(0)}`}</Text>}
    </g>;
  };
  const shear = (axis, sign) => {
    if (Math.abs(txy) < 0.5) return null;
    // On the +x′ face τ acts along +y′; on the +y′ face along +x′. Opposite faces carry the opposite sense.
    const faceDir = axis === 'x' ? ex : ey;
    const along = axis === 'x' ? ey : ex;
    const offset = half + 5;
    const middle = [cx + faceDir[0] * sign * offset, cy + faceDir[1] * sign * offset];
    const reach = Math.min(half * 0.85, 12 + Math.abs(txy) / 100 * 22);
    const sense = Math.sign(txy) * sign;
    return <Arrow key={'t' + axis + sign} x1={middle[0] - along[0] * reach * sense} y1={middle[1] - along[1] * reach * sense}
      x2={middle[0] + along[0] * reach * sense} y2={middle[1] + along[1] * reach * sense} color={tone.amber} width={2.2} head={8} />;
  };

  const label = `Stress element turned ${theta.toFixed(1)} degrees anticlockwise. Normal stress on the x-prime face ${sx.toFixed(1)} megapascals, on the y-prime face ${sy.toFixed(1)}, and shear ${txy.toFixed(1)} megapascals. Arrows pointing outward show tension and inward show compression.`;
  return <Schematic width={400} height={270} label={label}>
    <Arrow x1={44} y1={232} x2={96} y2={232} color={tone.muted} width={1.6} head={7} />
    <Arrow x1={44} y1={232} x2={44} y2={180} color={tone.muted} width={1.6} head={7} />
    <Text x={102} y={237} size={13.5} mono fill={tone.muted}>x</Text>
    <Text x={50} y={182} size={13.5} mono fill={tone.muted}>y</Text>
    <line x1={cx} x2={cx + half} y1={cy} y2={cy} stroke={tone.muted} strokeWidth="1.2" strokeDasharray="3 3" />
    {Math.abs(theta) > 1 && <ThetaArc cx={cx} cy={cy} r={24} theta={theta} />}
    <Text x={14} y={24} size={14} mono fill={tone.signal}>{`θ = ${theta.toFixed(1)}°`}</Text>
    <polygon points={corners.map(p => p.join(',')).join(' ')} fill={tone.lime} fillOpacity="0.16" stroke={tone.lime} strokeWidth="2.6" strokeLinejoin="round" />
    {normal('x', 1, sx, tone.teal, 'σx′')}{normal('x', -1, sx, tone.teal)}
    {normal('y', 1, sy, tone.violet, 'σy′')}{normal('y', -1, sy, tone.violet)}
    {shear('x', 1)}{shear('x', -1)}{shear('y', 1)}{shear('y', -1)}
    {Math.abs(txy) >= 0.5 && <Text x={386} y={24} anchor="end" size={14} mono fill={tone.signal}>{`τ ${txy.toFixed(0)}`}</Text>}
    <Text x={392} y={262} anchor="end" size={13} weight={500} fill={tone.muted}>MPa · outward = tension</Text>
  </Schematic>;
}

function MohrCircle({ sigmaX, sigmaY, tau, state }) {
  const size = 340;
  const middle = size / 2;
  // Largest possible absolute principal stress in the input domain is 250 MPa.
  const ticks = [-250, -125, 0, 125, 250];
  const extent = 250;
  const scale = (middle - 39) / extent;
  const px = value => middle + value * scale;
  const py = value => middle - 6 - value * scale;
  const label = `Mohr's circle with centre ${state.centre.toFixed(1)} megapascals and radius ${state.radius.toFixed(1)}. Principal stresses ${state.sigma1.toFixed(1)} and ${state.sigma2.toFixed(1)} megapascals. Horizontal axis is normal stress and the vertical axis is shear stress, positive upward.`;
  const shown = ticks.filter(tick => Math.abs(tick) <= extent);
  return <Schematic width={size} height={size} label={label}>
    {shown.map(tick => <g key={tick}>
      <line x1={px(tick)} x2={px(tick)} y1={py(-extent)} y2={py(extent)} stroke={tone.grid} />
      <line y1={py(tick)} y2={py(tick)} x1={px(-extent)} x2={px(extent)} stroke={tone.grid} />
      {tick !== 0 && <Text x={px(tick)} y={py(-extent) + 23} anchor="middle" size={12.5} weight={500} mono fill={tone.muted}>{tick}</Text>}
      {tick !== 0 && <Text x={px(-extent) - 4} y={py(tick) + 4} anchor="end" size={12.5} weight={500} mono fill={tone.muted}>{tick}</Text>}
    </g>)}
    <line x1={px(-extent)} x2={px(extent)} y1={py(0)} y2={py(0)} stroke={tone.axis} strokeWidth="1.6" />
    <line x1={px(0)} x2={px(0)} y1={py(-extent)} y2={py(extent)} stroke={tone.axis} strokeWidth="1.6" />
    <circle cx={px(state.centre)} cy={py(0)} r={state.radius * scale} fill={tone.lime} fillOpacity="0.08" stroke={tone.lime} strokeWidth="2.6" />
    <line x1={px(sigmaX)} y1={py(tau)} x2={px(sigmaY)} y2={py(-tau)} stroke={tone.muted} strokeWidth="1.8" strokeDasharray="5 4" />
    <line x1={px(state.sigmaXPrime)} y1={py(state.tauPrime)} x2={px(state.sigmaYPrime)} y2={py(-state.tauPrime)} stroke={tone.blue} strokeWidth="2.6" />
    <circle cx={px(sigmaX)} cy={py(tau)} r="5" fill={tone.muted} />
    <rect x={px(sigmaY) - 5} y={py(-tau) - 5} width="10" height="10" fill={tone.muted} />
    <circle cx={px(state.sigmaXPrime)} cy={py(state.tauPrime)} r="6.5" fill={tone.plot} stroke={tone.blue} strokeWidth="2.6" />
    <rect x={px(state.sigmaYPrime) - 6} y={py(-state.tauPrime) - 6} width="12" height="12" fill={tone.plot} stroke={tone.blue} strokeWidth="2.6" />
    {[state.sigma1, state.sigma2].map((value, index) => <path key={index}
      d={`M${px(value)} ${py(0) - 8}l8 8l-8 8l-8 -8z`} fill={tone.teal} />)}
    <Text x={px(extent)} y={336} anchor="end" size={13} weight={550} fill={tone.ink}>σ (MPa)</Text>
    <Text x={px(-extent)} y={18} size={13} weight={550} fill={tone.ink}>τ (MPa, up +)</Text>
  </Schematic>;
}

// A plane-stress element and its Mohr circle. Positive shear is plotted upward.
export function MohrLab() {
  const [sigmaX, setSigmaX] = useState(80);
  const [sigmaY, setSigmaY] = useState(-20);
  const [tau, setTau] = useState(40);
  const [theta, setTheta] = useState(0);
  const playback = useSweep({ value: theta, setValue: value => setTheta(Math.round(value * 10) / 10), from: 0, to: 90, seconds: 9, steps: 18 });
  const state = planeStress(sigmaX, sigmaY, tau, theta);
  const rows = [
    ['Centre (σx + σy)/2', state.centre.toFixed(2)], ['Radius', state.radius.toFixed(2)], ['σ1', state.sigma1.toFixed(2)], ['σ2', state.sigma2.toFixed(2)],
    ['τmax in plane', state.tauMax.toFixed(2)], ['Principal angle (°)', state.principalAngle?.toFixed(2) ?? 'Any angle'], ['σx′', state.sigmaXPrime.toFixed(2)],
    ['τx′y′', state.tauPrime.toFixed(2)], ['von Mises', state.vonMises.toFixed(2)], ['Tresca', state.tresca.toFixed(2)],
  ];
  const onPrincipal = Math.abs(state.tauPrime) < 1e-9;
  return <MechLab
    controls={<>
      <Slider name="Normal stress σx" value={sigmaX} min={-150} max={150} step={5} onChange={setSigmaX} format={value => value + ' MPa'} />
      <Slider name="Normal stress σy" value={sigmaY} min={-150} max={150} step={5} onChange={setSigmaY} format={value => value + ' MPa'} />
      <Slider name="Shear stress τxy" value={tau} min={-100} max={100} step={5} onChange={setTau} format={value => value + ' MPa'} />
      <Slider name="Element rotation θ (anticlockwise)" value={theta} min={-90} max={90} step={0.1} onChange={setTheta} format={value => value.toFixed(1) + '°'} />
      <button type="button" disabled={state.principalAngle===null} onClick={()=>{playback.reset();setTheta(state.principalAngle)}}>Turn to principal</button>
    </>}
    metrics={[
      ['Principal σ1, σ2', `${state.sigma1.toFixed(1)}, ${state.sigma2.toFixed(1)} MPa`],
      ['Principal angle θp', state.principalAngle === null ? 'Any angle' : `${state.principalAngle.toFixed(1)}°`],
      ['Max in-plane shear', `${state.tauMax.toFixed(1)} MPa`],
      ['Rotated (σx′, τx′y′)', `${state.sigmaXPrime.toFixed(1)}, ${state.tauPrime.toFixed(1)} MPa`, onPrincipal ? 'success' : undefined],
      ['von Mises σvm (Tresca)', `${state.vonMises.toFixed(1)} (${state.tresca.toFixed(1)}) MPa`],
    ]}
    takeaway={state.radius===0 ? 'All orientations have the same normal stress and zero shear. The circle has shrunk to a point.' :
      (theta===0 ? 'Start with the round marker on the original x face. ' : `The element turned ${Math.abs(theta).toFixed(1)}° ${theta>0?'anticlockwise':'clockwise'}. Its marker turned ${Math.abs(2*theta).toFixed(1)}° ${theta>0?'clockwise':'anticlockwise'}. `) +
      `The face has ${Math.abs(state.sigmaXPrime).toFixed(1)} MPa of ${state.sigmaXPrime<0?'compression':'tension'} and ${onPrincipal?'zero':state.tauPrime.toFixed(1)+' MPa of'} shear. The principal planes have zero shear.`}
    notes={['Plane stress with no stress through the thickness, in a linear elastic isotropic material. The round marker follows the x face and the square follows the y face. Diamonds mark zero shear. Turning the element anticlockwise by θ turns the diameter clockwise by 2θ. At zero radius all faces are principal. The von Mises and Tresca values compare with a uniaxial yield strength of ductile metal. They do not predict brittle fracture.']}
    table={{ summary: 'Inspect stress transformation values', caption: 'Values behind the circle at the current inputs', columns: ['Quantity', 'Value (MPa unless stated)'], rows }}>
    <DualStage>
      <PlotStage formula="σx′ = C + R·cos(2θ − 2θp)" status={onPrincipal ? 'Principal planes · τ = 0' : `θ = ${theta.toFixed(1)}°`} tone={onPrincipal ? 'success' : 'primary'}
        captionLeft="Element turned by θ" captionRight="Short arrows enlarged">
        <StressElement theta={theta} sx={state.sigmaXPrime} sy={state.sigmaYPrime} txy={state.tauPrime} />
        <div className="mech-stage-foot">
          <PlaybackBar playing={playback.playing} onTogglePlay={playback.toggle} onStep={playback.step} onReset={playback.reset}
            stepLabel="Turn 5°" readout={`Rotate the element · θ ${theta.toFixed(1)}°`} />
        </div>
      </PlotStage>
      <PlotStage formula="C = (σx + σy)/2 · R = √(((σx − σy)/2)² + τ²)" status={`R ${state.radius.toFixed(1)} MPa`}
        captionLeft="Blue diameter turns by 2θ" captionRight="Grey: original x–y faces">
        <MohrCircle sigmaX={sigmaX} sigmaY={sigmaY} tau={tau} state={state} />
      </PlotStage>
    </DualStage>
  </MechLab>;
}
