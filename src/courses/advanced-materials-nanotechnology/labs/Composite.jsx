import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, ModelPlot, Select, blue, format, primary, secondary } from './LabParts.jsx';
import { alignments, compositeModulus } from './models.js';

const alignOptions = Object.entries(alignments).map(([id, option]) => [id, option.label]);
const MAX_FIBRE = 60;
const fibreSteps = Array.from({ length: MAX_FIBRE / 5 + 1 }, (_, step) => step * 5);
const percent = value => value + '%';
const gpa = format('GPa', 2);
const GATE = 35;

export default function Composite() {
  const [fibre, setFibre] = useState(40);
  const [modulus, setModulus] = useState(120);
  const [alignment, setAlignment] = useState('axial');
  const [transfer, setTransfer] = useState(1);
  const [voids, setVoids] = useState(0);
  const calculate = fraction => compositeModulus(fraction, modulus, alignments[alignment].factor, transfer, voids);
  const result = calculate(fibre);
  const samples = fibreSteps.map(value => [value, calculate(value)]);
  const seriesValues = field => samples.map(([value, model]) => [value, model[field]]);
  const upper = seriesValues('equalStrain');
  const lower = seriesValues('equalStress');
  const outsideSolidAssumptions = result.adjusted < result.equalStress - 1e-9;
  const max = Math.max(60, Math.ceil(upper.at(-1)[1] / 100) * 100);
  const axes = {
    label: 'Ideal equal-strain and equal-stress envelope with a separate process sensitivity curve and 35 GPa screen',
    xLabel: 'Fibre in solids (%)', yLabel: 'Modulus (GPa)',
    xDomain: [0, MAX_FIBRE], yDomain: [0, max], xTicks: [0, 15, 30, 45, MAX_FIBRE],
    compactXTicks: [0, 30, MAX_FIBRE], yTicks: [0, max / 2, max],
  };
  const series = [
    { label: 'Ideal equal strain, dotted', tone: secondary, dash: '2 3', values: upper },
    { label: 'Ideal equal stress, dash-dot', tone: blue, dash: '7 3 2 3', values: lower },
    { label: 'Process sensitivity, dashed', tone: primary, values: seriesValues('porous') },
  ];
  return <Lab
    controls={<>
      <Slider name="Fibre volume in the solids" value={fibre} onChange={setFibre} min={0} max={MAX_FIBRE} step={5} format={percent} />
      <Slider name="Reinforcement modulus" value={modulus} onChange={setModulus} min={50} max={1000} step={10} format={format('GPa')} />
      <Select name="Alignment" value={alignment} onChange={setAlignment} options={alignOptions} />
      <Slider name="Load-transfer factor" value={transfer} onChange={setTransfer} min={0.2} max={1} step={0.1} format={v => v.toFixed(2)} />
      <Slider name="Void fraction of entire specimen" value={voids} onChange={setVoids} min={0} max={10} format={percent} />
    </>}
    scope="Synthetic 3 GPa matrix. Ideal bounds assume small elastic strains and perfectly bonded solid phases. The separate teaching estimate scales the fibre contribution by alignment and load transfer, then scales the total by the solid volume fraction. It has no calibrated scatter or part-level strength."
    metrics={[
      ['Ideal equal-strain modulus', gpa(result.equalStrain)],
      ['Ideal equal-stress modulus', gpa(result.equalStress)],
      ['Process sensitivity estimate', gpa(result.porous)],
      ['Change from equal strain', ((result.porous / result.equalStrain - 1) * 100).toFixed(1) + '%'],
    ]}
    headers={['Fibre in solids (%)', 'Equal strain (GPa)', 'Equal stress (GPa)', 'Adjusted solid (GPa)', 'After void penalty (GPa)']}
    rows={samples.map(([value, model]) => [value, ...['equalStrain', 'equalStress', 'adjusted', 'porous'].map(key => model[key].toFixed(3))])}
  >
    <ModelPlot axes={axes} series={series} band={{ upper, lower }}
      threshold={{ value: GATE, label: 'Decision floor, 35 GPa' }}
      active={[{ label: 'Selected process estimate ' + gpa(result.porous), x: fibre, y: result.porous }]} />
    <p className="materials-decision"><strong>Model screen.</strong> {outsideSolidAssumptions
      ? 'The teaching estimate falls below the perfectly bonded solid comparison even before the void penalty. Ineffective load transfer can behave like a weak interface. Measure the response before using this estimate for a design decision.'
      : (result.porous >= GATE ? 'Meets' : 'Below') + ' 35 GPa.'}
      {fibre === 0 && voids > 0 ? ' The selected point represents a porous matrix.' : ''}</p>
  </Lab>;
}
