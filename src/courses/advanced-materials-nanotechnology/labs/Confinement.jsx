import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, ModelPlot, Select, blue, primary } from './LabParts.jsx';
import { wellLevels } from './models.js';

const widths = [1, 1.5, 2, 3, 4, 6, 10, 100, 1000, 10000];
const masses = [['1', 'Free electron'], ['0.13', '0.13 × electron mass']];
const fmt = value => value < 0.0001 ? value.toExponential(3) : value.toFixed(4);

export default function Confinement() {
  const [index, setIndex] = useState(2);
  const [mass, setMass] = useState('1');
  const width = widths[index];
  const result = wellLevels(width, Number(mass));
  const samples = Array.from({ length: 41 }, (_, step) => {
    const logWidth = step / 10;
    return [logWidth, wellLevels(10 ** logWidth, Number(mass))];
  });
  const axes = {
    label: 'Confinement energy against width on logarithmic scales',
    xLabel: 'log₁₀ width (nm)', yLabel: 'log₁₀ energy (eV)',
    xDomain: [0, 4], yDomain: [-9, 2], xTicks: [0, 1, 2, 3, 4], compactXTicks: [0, 2, 4],
    yTicks: [-9, -6, -3, 0, 2],
  };
  const series = [
    { label: 'Ideal level 1, dotted', tone: blue, dash: '2 3', values: samples.map(([x, levels]) => [x, Math.log10(levels.first)]) },
    { label: 'Ideal level 2, dashed', tone: primary, values: samples.map(([x, levels]) => [x, Math.log10(levels.second)]) },
  ];
  return <Lab
    controls={<>
      <Slider name="Well width" value={index} onChange={setIndex} min={0} max={widths.length - 1} format={i => widths[i] + ' nm'} />
      <Select name="Carrier mass" value={mass} onChange={setMass} options={masses} />
    </>}
    scope="The ideal hard-wall model gives confinement energies for one carrier of the selected mass. On either axis, one step of one unit means a factor of ten. Read the energy and spacing in electronvolts below the plot. Finite barriers and electron–hole interactions are outside this model."
    metrics={[
      ['Ideal level 1', fmt(result.first) + ' eV'], ['Ideal level 2', fmt(result.second) + ' eV'],
      ['Ideal level spacing', fmt(result.spacing) + ' eV'],
    ]}
    headers={['Well width (nm)', 'Level 1 (eV)', 'Level 2 (eV)', 'Spacing (eV)']}
    rows={widths.map(value => {
      const levels = wellLevels(value, Number(mass));
      return [value, fmt(levels.first), fmt(levels.second), fmt(levels.spacing)];
    })}
  >
    <ModelPlot axes={axes} series={series}
      active={[result.first, result.second].map((energy, index) => ({
        label: 'Selected level ' + (index + 1) + ' at ' + fmt(energy) + ' eV', x: Math.log10(width), y: Math.log10(energy),
      }))} />
  </Lab>;
}
