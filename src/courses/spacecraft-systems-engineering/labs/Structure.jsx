import React, { useId, useState } from 'react';
import {
  Arrow, BudgetBars, Dimension, DualStage, HaloLabel, Lab, PlotStage, Schematic, Select, Slider, fixed, format, tone,
} from './LabParts.jsx';
import { MATERIALS, MIN_LATERAL_FREQUENCY_HZ, meetsLateralFrequency, tubeStructure } from './models.js';

const metre = format('m', 2);
const mm = format('mm', 1);
const g = format('g', 1);

function TubeSchematic({ radius, wall, height, axialG, lateralG, stress, pass, frequency }) {
  const hatch = useId().replace(/:/g, '');
  const groundY = 236;
  const tubeH = 60 + (height - 0.5) / 0.6 * 90;
  const half = 12 + (radius - 0.06) / 0.09 * 18;
  const wallPx = 2 + (wall - 0.8) / 3.2 * 5;
  const cx = 128;
  const topY = groundY - tubeH;
  const massW = 74;
  const massH = 26;
  const deflection = 8 + lateralG * 4.5;
  const mode = Array.from({ length: 25 }, (_, i) => {
    const s = i / 24;
    const shape = (3 * s * s - s * s * s) / 2;
    return [cx + deflection * shape, groundY - s * tubeH];
  });
  const axialLen = 12 + axialG * 3.4;
  const lateralLen = lateralG > 0 ? 14 + lateralG * 8 : 0;
  const hot = pass ? tone.success : tone.danger;
  const ringR = 26;
  const ringT = 2.5 + (wall - 0.8) / 3.2 * 5;
  return <Schematic width={320} height={262}
    label={`Thin-walled launch tube of radius ${fixed(radius, 2)} m and wall ${fixed(wall, 1)} mm carrying a 100 kg mass at ${fixed(height, 2)} m, with ${fixed(axialG, 1)} g axial and ${fixed(lateralG, 1)} g lateral load and its first bending mode`}>
    <defs>
      <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="7" stroke={tone.axis} strokeWidth="2" />
      </pattern>
    </defs>
    <rect x={cx - 70} y={groundY} width="140" height="12" fill={`url(#${hatch})`} />
    <line x1={cx - 70} x2={cx + 70} y1={groundY} y2={groundY} stroke={tone.ink} strokeWidth="2" />
    <HaloLabel x={cx + 72} y={groundY + 11} anchor="start" size={11} weight={500} mono fill={tone.muted}>clamped interface</HaloLabel>

    <polyline points={mode.map(p => p.join(',')).join(' ')} fill="none" stroke={tone.blue} strokeWidth="2" strokeDasharray="5 3" />
    <rect x={cx + deflection - massW / 2} y={topY - massH} width={massW} height={massH} rx="3"
      fill="none" stroke={tone.blue} strokeWidth="1.4" strokeDasharray="5 3" />

    <rect x={cx - half} y={topY} width={half * 2} height={tubeH} fill={tone.teal} fillOpacity="0.1" />
    <rect x={cx - half} y={topY} width={wallPx} height={tubeH} fill={tone.teal} fillOpacity="0.85" />
    <rect x={cx + half - wallPx} y={topY} width={wallPx} height={tubeH} fill={tone.teal} fillOpacity="0.85" />
    <rect x={cx - massW / 2} y={topY - massH} width={massW} height={massH} rx="3" fill={tone.card} stroke={tone.ink} strokeWidth="1.6" />
    <HaloLabel x={cx} y={topY - massH / 2 + 4.5} size={12.5} weight={700} fill={tone.ink} halo={tone.card}>100 kg</HaloLabel>

    <Arrow x1={cx} y1={topY - massH - axialLen - 4} x2={cx} y2={topY - massH - 3} color={tone.violet} width={2.4} />
    <HaloLabel x={cx + 7} y={topY - massH - axialLen / 2} anchor="start" size={12} mono fill={tone.violet}>{'Along ' + fixed(axialG, 1) + ' g'}</HaloLabel>
    {lateralLen > 0 && <>
      <Arrow x1={cx - massW / 2 - lateralLen - 4} y1={topY - massH / 2} x2={cx - massW / 2 - 3} y2={topY - massH / 2} color={tone.amber} width={2.4} />
      <HaloLabel x={8} y={topY - massH - 6} anchor="start" size={11} mono fill={tone.signal}>{'Sideways ' + fixed(lateralG, 1) + ' g'}</HaloLabel>
    </>}

    <Dimension x1={cx - half - 18} y1={groundY} x2={cx - half - 18} y2={topY} offset={0} label="" />
    <HaloLabel x={cx - half - 24} y={(groundY + topY) / 2 + 4} anchor="end" size={12} mono fill={tone.muted}>{'H ' + fixed(height, 2) + ' m'}</HaloLabel>

    {stress && <>
      {(lateralG ? [1] : [-1, 1]).map(side =>
        <circle key={side} cx={cx + side * (half - wallPx / 2)} cy={groundY - 4} r="4.5" fill={hot} stroke={tone.plot} strokeWidth="1.5" />)}
      <HaloLabel x={cx + half + 10} y={groundY - 5} anchor="start" size={11.5} fill={hot}>
        {lateralG ? 'Peak stress' : 'Same stress all round'}
      </HaloLabel>
    </>}

    <g transform="translate(262 62)">
      <circle r={ringR} fill="none" stroke={tone.teal} strokeWidth={ringT} />
      <line x1="0" y1="0" x2={ringR * 0.72} y2={-ringR * 0.72} stroke={tone.muted} strokeWidth="1.2" />
      <HaloLabel x={4} y={-4} anchor="start" size={11.5} mono fill={tone.ink}>R</HaloLabel>
      <HaloLabel x={0} y={ringR + 18} size={11.5} mono fill={tone.muted}>{'R ' + fixed(radius * 1000, 0) + ' mm'}</HaloLabel>
      <HaloLabel x={0} y={ringR + 37} size={11.5} mono fill={tone.muted}>{'t ' + fixed(wall, 1) + ' mm'}</HaloLabel>
      <HaloLabel x={0} y={-ringR - 9} size={11} weight={600} fill={tone.muted}>section</HaloLabel>
    </g>
    <line x1={cx + half + deflection * 0.4 + 4} x2={198} y1={groundY - tubeH * 0.55} y2={groundY - tubeH * 0.55} stroke={tone.blue} strokeWidth="1" strokeDasharray="2 3" />
    <HaloLabel x={202} y={groundY - tubeH * 0.55 - 4} anchor="start" size={11.5} weight={500} fill={tone.blue}>bending mode 1</HaloLabel>
    <HaloLabel x={202} y={groundY - tubeH * 0.55 + 12} anchor="start" size={11.5} mono fill={tone.blue}>{fixed(frequency, 1) + ' Hz'}</HaloLabel>
  </Schematic>;
}

export default function Structure({ view }) {
  const [material, setMaterial] = useState('aluminium');
  const [radius, setRadius] = useState(0.10);
  const [wall, setWall] = useState(1.5);
  const [height, setHeight] = useState(0.80);
  const [axialG, setAxialG] = useState(6);
  const [lateralG, setLateralG] = useState(2);
  const properties = MATERIALS[material];
  const usesYield = properties.yieldPa !== undefined;
  const factorOfSafety = usesYield ? 1.25 : 1.5;
  const strengthLabel = usesYield ? 'Yield' : 'Ultimate';
  const strengthMPa = (properties.yieldPa ?? properties.ultimatePa) / 1e6;
  const design = { massKg: 100, heightM: height, radiusM: radius, wallM: wall / 1000, material: properties, axialG, lateralG, factorOfSafety };
  const result = tubeStructure(design);
  const conservative = tubeStructure({ ...design, material: { ...properties, modulusPa: properties.modulusPa * 0.9 } });
  const stress = view === 'stress';
  const checkedMPa = result.combinedStressPa * factorOfSafety / 1e6;
  const lateralPass = meetsLateralFrequency(result.lateralFrequencyHz);
  const strengthPass = result.marginOfSafety >= 0;
  const stagePass = stress ? strengthPass : lateralPass;
  const status = stress
    ? 'Margin ' + (result.marginOfSafety >= 0 ? '+' : '') + fixed(result.marginOfSafety, 2) + (strengthPass ? ' · PASS' : ' · EXCEEDED')
    : 'Lateral ' + fixed(result.lateralFrequencyHz, 2) + ' Hz' + (lateralPass ? ' · PASS' : ' · BELOW 25 Hz');
  return <Lab scope="A thin tube supports 100 kg. Check how fast it shakes and whether it can carry the load."
    controls={<>
      <Select name="Illustrative material" value={material} onChange={setMaterial} wide
        choices={Object.entries(MATERIALS).map(([key, value]) => [key, value.label])} />
      <Slider name="Tube radius" min={0.06} max={0.15} step={0.01} value={radius} onChange={setRadius} format={metre} />
      <Slider name="Wall thickness" min={0.8} max={4} step={0.1} value={wall} onChange={setWall} format={mm} />
      <Slider name="Centre of mass height" min={0.5} max={1.1} step={0.05} value={height} onChange={setHeight} format={metre} />
      <Slider name="Axial load factor" min={2} max={10} step={0.5} value={axialG} onChange={setAxialG} format={g} />
      <Slider name="Lateral load factor" min={0} max={5} step={0.5} value={lateralG} onChange={setLateralG} format={g} />
    </>}
    metrics={[
      ['Lateral frequency estimate', fixed(result.lateralFrequencyHz, 2) + ' Hz', lateralPass ? 'success' : 'danger'],
      ['Lateral frequency at 10% lower modulus', fixed(conservative.lateralFrequencyHz, 2) + ' Hz', meetsLateralFrequency(conservative.lateralFrequencyHz) ? 'primary' : 'signal'],
      ['Tube mass estimate', fixed(result.tubeMassKg, 2) + ' kg'],
      [strengthLabel + ' margin of safety', fixed(result.marginOfSafety, 2), strengthPass ? 'success' : 'danger'],
      ['Decisions', (lateralPass ? 'Lateral pass' : 'Lateral below 25 Hz') + ' · ' +
        strengthLabel + (strengthPass ? ' pass' : ' exceeded'), lateralPass && strengthPass ? 'success' : 'danger'],
    ]}
    assumptions="The tube is fixed at the base. We ignore its mass when finding the frequency. The illustrative factors are 1.25 against metal yield and 1.5 against composite ultimate strength in the nominal loading direction. Real laminate strength depends on layup, loading direction and failure mode. The lower-modulus case tests sensitivity. The calculation omits joints, local vibration and buckling."
    headers={['Model estimate', 'Value', 'Unit']}
    rows={[
      ['Axial frequency', fixed(result.axialFrequencyHz, 2), 'Hz'], ['Lateral frequency', fixed(result.lateralFrequencyHz, 2), 'Hz'],
      ['Axial stress', fixed(result.axialStressPa / 1e6, 2), 'MPa'], ['Bending stress', fixed(result.bendingStressPa / 1e6, 2), 'MPa'],
      ['Factored combined stress', fixed(checkedMPa, 2), 'MPa'], ['Assumed ' + strengthLabel.toLowerCase() + ' comparison', fixed(strengthMPa, 2), 'MPa'],
    ]}>
    <DualStage>
      <PlotStage formula={stress ? 'Strength margin' : 'First lateral frequency'}
        status={status} tone={stagePass ? 'success' : 'danger'}
        captionLeft={stress ? 'Factor ' + factorOfSafety + ' on ' + strengthLabel.toLowerCase() : 'Lateral frequency must be at least 25 Hz'}>
        <BudgetBars label={stress ? 'Factored stress compared with assumed ' + strengthLabel.toLowerCase() + ' strength' : 'Lateral frequencies compared with the minimum'}
          unit={stress ? 'MPa' : 'Hz'} max={stress ? 1.1 * strengthMPa : 45}
          limit={stress ? strengthMPa : MIN_LATERAL_FREQUENCY_HZ}
          limitTag={stress ? strengthLabel + ' ' + fixed(strengthMPa, 0) + ' MPa' : 'At least ' + MIN_LATERAL_FREQUENCY_HZ + ' Hz'}
          limitLabel={stress ? 'Assumed ' + strengthLabel.toLowerCase() + ' comparison' : 'Lateral frequency of at least 25 Hz'}
          bars={stress ? [
            { name: 'Axial + bending stress', valueText: fixed(result.combinedStressPa / 1e6, 1) + ' MPa', parts: [
              { key: 'axial', label: 'Axial stress', value: result.axialStressPa / 1e6, tone: tone.violet },
              { key: 'bending', label: 'Bending stress', value: result.bendingStressPa / 1e6, tone: tone.amber },
            ] },
            { name: 'Factored combined stress', valueTone: strengthPass ? tone.success : tone.danger, parts: [
              { key: 'stress', label: 'Factored stress (× FS)', value: checkedMPa, tone: strengthPass ? tone.blue : tone.danger, estimate: true },
            ] },
          ] : [
            { name: 'Baseline property estimate', valueTone: lateralPass ? tone.success : tone.danger, parts: [
              { key: 'nominal', label: 'Baseline modulus', value: result.lateralFrequencyHz, tone: tone.blue },
            ] },
            { name: 'Lower-modulus sensitivity', parts: [
              { key: 'low', label: '10% lower modulus', value: conservative.lateralFrequencyHz, tone: tone.teal, estimate: true },
            ] },
          ]} />
      </PlotStage>
      <PlotStage formula="Tube cross-section and bending" status={properties.label} tone="primary">
        <TubeSchematic radius={radius} wall={wall} height={height} axialG={axialG} lateralG={lateralG}
          stress={stress} pass={stagePass} frequency={result.lateralFrequencyHz} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
