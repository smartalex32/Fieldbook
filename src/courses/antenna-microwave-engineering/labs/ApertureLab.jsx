import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import {
  apertureCut, apertureDirectivity, circularTaperEfficiency, circularTapers, rectangularTaperEfficiency, rectangularTapers,
} from './aperture-models.js';
import { DataDisclosure, Line, SelectControl, dbText, fixed } from './plots.jsx';

const tableAngles = [0, 2, 4, 6, 8, 10, 15, 20, 30];

export default function ApertureLab({ initialShape = 'circular', initialTaper = 'uniform', initialSize = 10 }) {
  const [shape, setShape] = useState(initialShape);
  const [taper, setTaper] = useState(initialTaper);
  const [size, setSize] = useState(initialSize);
  const circular = shape === 'circular';
  const tapersForShape = circular ? circularTapers : rectangularTapers;
  const activeTaper = tapersForShape[taper] ? taper : 'uniform';

  const model = useMemo(() => {
    const cut = apertureCut({ shape, taper: activeTaper, sizeWavelengths: size });
    const efficiency = circular ? circularTaperEfficiency(activeTaper) : rectangularTaperEfficiency(activeTaper) ** 2;
    const area = circular ? Math.PI * size ** 2 / 4 : size ** 2;
    const directivity = apertureDirectivity(area, efficiency);
    return { cut, efficiency, directivity, points: cut.thetas.map((theta, i) => [theta, Math.max(-40, 20 * Math.log10(Math.max(cut.values[i], 1e-4)))]) };
  }, [shape, activeTaper, size, circular]);
  const { cut } = model;

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <SelectControl label="Aperture shape" value={shape} onChange={setShape}
        options={[['circular', 'Circular aperture (diameter D)'], ['rectangular', 'Square aperture (side D), one principal cut']]} />
      <SelectControl label="Amplitude taper" value={activeTaper} onChange={setTaper}
        options={Object.entries(tapersForShape).map(([key, { label }]) => [key, label])} />
      <Slider name="Aperture size D/λ" min={2} max={40} step={1} value={size} format={v => v + ' λ'} onChange={setSize} />
    </div>
    <Metrics items={[
      ['Half-power beamwidth', cut.hpbwDeg === null ? 'Wider than the plot' : fixed(cut.hpbwDeg, 1) + '°'],
      ['Null-to-null width', cut.firstNullDeg === null ? 'Beyond ±90°' : fixed(cut.firstNullDeg, 1) + '°'],
      ['Peak sidelobe', cut.sidelobeDb === null ? 'None in the plotted range' : dbText(cut.sidelobeDb, 1)],
      ['Taper efficiency', fixed(model.efficiency, 3)],
      ['Directivity D₀', fixed(10 * Math.log10(model.directivity), 2) + ' dBi'],
    ]} />
    <Legend items={[['Far-field pattern (solid)', color.lime], ['−3 dB level (dashed)', color.amber]]} />
    <Axes responsive label={'Far-field pattern of a ' + shape + ' aperture of size ' + size + ' wavelengths in decibels against angle from the aperture normal'}
      xLabel="Angle from the aperture normal (degrees)" yLabel="Relative level (dB)" xDomain={[-90, 90]} yDomain={[-40, 0]}
      xTicks={[-90, -60, -30, 0, 30, 60, 90]} compactXTicks={[-90, -45, 0, 45, 90]} yTicks={[-40, -30, -20, -10, 0]}>
      {(x, y) => <>
        <Line points={model.points} map={([a, v]) => [x(a), y(v)]} tone={color.lime} />
        <line x1={x(-90)} x2={x(90)} y1={y(-3.01)} y2={y(-3.01)} stroke={color.amber} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
      </>}
    </Axes>
    <p className="lab-caption">The pattern is the Fourier transform of the aperture field in a plane aperture, ignoring the aperture element's own obliquity factor and any edge diffraction.
      Directivity uses D₀ = 4πA ε / λ² with A the area and ε the taper efficiency. For the square, the selected taper applies along both axes, so the area efficiency is the square of the one-axis value. In real apertures, spillover, blockage and phase error also affect the pattern.</p>
    <DataDisclosure caption="Relative level at selected angles" columns={['Angle (°)', 'Level (dB)']}
      rows={tableAngles.map(angle => {
        const index = Math.round((angle + 90) * 4);
        return [angle, dbText(model.points[index][1], 1)];
      })} />
  </div>;
}
