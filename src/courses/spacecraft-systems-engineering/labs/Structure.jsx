import React, { useState } from 'react';
import { BudgetBars, Lab, Select, Slider, color, fixed, format } from './LabParts.jsx';
import { MATERIALS, tubeStructure } from './models.js';

const metre = format('m', 2);
const mm = format('mm', 1);
const g = format('g', 1);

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
  return <Lab scope="Input: 100 kg supported mass and synthetic launch loads. Model: mass on a thin-walled tube. Decision: frequency and strength screens."
    controls={<>
      <Select name="Illustrative material" value={material} onChange={setMaterial}
        choices={Object.entries(MATERIALS).map(([key, value]) => [key, value.label])} />
      <Slider name="Tube radius" min={0.06} max={0.15} step={0.01} value={radius} onChange={setRadius} format={metre} />
      <Slider name="Wall thickness" min={0.8} max={4} step={0.1} value={wall} onChange={setWall} format={mm} />
      <Slider name="Centre of mass height" min={0.5} max={1.1} step={0.05} value={height} onChange={setHeight} format={metre} />
      <Slider name="Axial load factor" min={2} max={10} step={0.5} value={axialG} onChange={setAxialG} format={g} />
      <Slider name="Lateral load factor" min={0} max={5} step={0.5} value={lateralG} onChange={setLateralG} format={g} />
    </>}
    metrics={[
      ['Lateral frequency estimate', fixed(result.lateralFrequencyHz, 2) + ' Hz'],
      ['Lateral frequency at 10% lower modulus', fixed(conservative.lateralFrequencyHz, 2) + ' Hz'],
      ['Tube mass estimate', fixed(result.tubeMassKg, 2) + ' kg'],
      [strengthLabel + ' margin of safety', fixed(result.marginOfSafety, 2)],
      ['Decisions', (result.lateralFrequencyHz >= 25 ? 'Lateral pass' : 'Lateral below 25 Hz') + ' · ' +
        strengthLabel + (result.marginOfSafety >= 0 ? ' pass' : ' exceeded')],
    ]}
    assumptions="Rigid mass on a massless, clamped tube for frequency. The illustrative factors are 1.25 against metal yield and 1.5 against composite ultimate strength in the nominal loading direction. Real laminate strength depends on layup, loading direction and failure mode. The lower-modulus case tests sensitivity. No joints, local modes, amplification, buckling or flight allowables."
    headers={['Model estimate', 'Value', 'Unit']}
    rows={[
      ['Axial frequency', fixed(result.axialFrequencyHz, 2), 'Hz'], ['Lateral frequency', fixed(result.lateralFrequencyHz, 2), 'Hz'],
      ['Axial stress', fixed(result.axialStressPa / 1e6, 2), 'MPa'], ['Bending stress', fixed(result.bendingStressPa / 1e6, 2), 'MPa'],
      ['Factored combined stress', fixed(checkedMPa, 2), 'MPa'], ['Typical ' + strengthLabel.toLowerCase() + ' comparison', fixed(strengthMPa, 2), 'MPa'],
    ]}>
    <BudgetBars label={stress ? 'Factored stress compared with typical ' + strengthLabel.toLowerCase() + ' strength' : 'Lateral frequencies compared with the minimum'}
      unit={stress ? 'MPa' : 'Hz'} max={stress ? 1.1 * strengthMPa : 45}
      limit={stress ? strengthMPa : 25}
      limitLabel={stress ? 'Typical ' + strengthLabel.toLowerCase() + ' comparison · ' + fixed(strengthMPa, 0) + ' MPa' : 'Minimum lateral frequency · 25 Hz'}
      bars={stress ? [
        { name: 'Factored combined stress', parts: [{ key: 'stress', value: checkedMPa, tone: color.lime, estimate: true }] },
      ] : [
        { name: 'Baseline property estimate', parts: [{ key: 'nominal', value: result.lateralFrequencyHz, tone: color.lime, estimate: true }] },
        { name: 'Lower-modulus sensitivity', parts: [{ key: 'low', value: conservative.lateralFrequencyHz, tone: color.blue, estimate: true }] },
      ]} />
  </Lab>;
}
