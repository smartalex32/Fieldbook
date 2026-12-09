import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import {
  FLOOR_DB, analysePatternCut, arrayFieldAt, dipoleFieldAtElevation, directivityFromElevation, gratingLobes,
  normalisedDb, polarCut, relativePower, tapers,
} from './pattern-models.js';
import { DataDisclosure, Line, PolarPlot, SelectControl, dbText, fixed } from './plots.jsx';

const modes = [
  ['dipole', 'Thin dipole (length L/λ)'],
  ['array', 'Linear array of isotropic elements'],
  ['dipole-array', 'Linear array of collinear λ/2 dipoles'],
];

const elevations = Array.from({ length: 721 }, (_, i) => -90 + i / 4);
const tableAngles = [-90, -75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75, 90];

export default function RadiationPatternLab({
  initialMode = 'dipole', initialLength = 0.5, initialCount = 8, initialSpacing = 0.5, initialSteer = 0, initialTaper = 'uniform', showGain = false,
}) {
  const [mode, setMode] = useState(initialMode);
  const [length, setLength] = useState(initialLength);
  const [count, setCount] = useState(initialCount);
  const [spacing, setSpacing] = useState(initialSpacing);
  const [steer, setSteer] = useState(initialSteer);
  const [taper, setTaper] = useState(initialTaper);
  const [scale, setScale] = useState('db');
  const [efficiency, setEfficiency] = useState(80);
  const [reflection, setReflection] = useState(0.2);
  const isArray = mode !== 'dipole';
  const minSpacing = mode === 'dipole-array' ? 0.5 : 0.25;
  const spacingUsed = Math.max(spacing, minSpacing);

  const model = useMemo(() => {
    const weights = tapers[taper].weights(count);
    const fieldAt = mode === 'dipole'
      ? alpha => dipoleFieldAtElevation(alpha, length)
      : alpha => arrayFieldAt({ alpha, count, spacing: spacingUsed, steerDeg: steer, weights, element: mode === 'array' ? 'isotropic' : 'dipole' });
    const cartesian = elevations.map(deg => [deg, fieldAt(deg * Math.PI / 180)]);
    const beam = analysePatternCut(fieldAt, { steerDeg: isArray ? steer : undefined });
    const directivity = directivityFromElevation(fieldAt);
    const elementCut = mode === 'dipole-array' ? polarCut(alpha => dipoleFieldAtElevation(alpha, 0.5)) : null;
    const lobes = isArray ? gratingLobes({ spacing: spacingUsed, steerDeg: steer }) : [];
    return { beam, cartesian, directivity, elementCut, polar: polarCut(fieldAt), lobes };
  }, [mode, length, count, spacingUsed, steer, taper, isArray]);

  const { peakAngle, peak, strongest, lowerDeg, upperDeg, firstNulls, secondaryDb } = model.beam;
  const linear = scale === 'linear';
  const level = linear ? relativePower : normalisedDb;
  const toLevel = (points, reference = strongest) => points.map(([angle, field]) => [angle, level(field, reference)]);
  const directivityDbi = 10 * Math.log10(model.directivity);
  const gainDbi = directivityDbi + 10 * Math.log10(efficiency / 100);
  const realisedGainDbi = gainDbi + 10 * Math.log10(1 - reflection ** 2);
  const hasWidth = lowerDeg !== null && upperDeg !== null;
  const width = hasWidth ? fixed(upperDeg - lowerDeg, 1) + '°' : 'Crossing outside the cut';
  const grating = model.lobes.length ? model.lobes.map(angle => fixed(angle, 1) + '°').join(', ') : 'None in visible space';
  const metrics = [
    ['Peak directivity D₀', fixed(directivityDbi, 2) + ' dBi'],
    ['Half-power beamwidth', width],
    ['Strongest secondary peak', Number.isFinite(secondaryDb) ? dbText(Math.abs(secondaryDb) < 0.05 ? 0 : secondaryDb, 1) : 'None in this cut'],
    [isArray ? 'Intended beam peak' : 'Peak direction', fixed(peakAngle, 2) + '° from broadside'],
    ...(isArray ? [['Array-factor grating lobes', grating]] : []),
    ...(showGain ? [['Peak gain', fixed(gainDbi, 2) + ' dBi'], ['Peak realised gain', fixed(realisedGainDbi, 2) + ' dBi']] : []),
  ];
  const polarSeries = [
    { id: 'total', points: toLevel(model.polar), tone: color.lime, width: 2.4 },
    ...(model.elementCut ? [{ id: 'element', points: toLevel(model.elementCut, 1), tone: color.teal, dash: '6 4', width: 1.6 }] : []),
  ];
  const sector = [[lowerDeg, 'lower'], [upperDeg, 'upper']].filter(([angle]) => angle !== null);
  const beamRows = [
    ['Beam peak', peakAngle, peak ** 2 / strongest ** 2],
    ['Lower half-power crossing', lowerDeg, 0.5 * peak ** 2 / strongest ** 2],
    ['Upper half-power crossing', upperDeg, 0.5 * peak ** 2 / strongest ** 2],
    ['First null below the peak', firstNulls[0], 0],
    ['First null above the peak', firstNulls[1], 0],
  ];

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <SelectControl label="Antenna mode" value={mode} onChange={setMode} options={modes} />
      {mode === 'dipole'
        ? <Slider name="Dipole length L/λ" min={0.1} max={1.5} step={0.05} value={length} format={v => fixed(v, 2) + ' λ'} onChange={setLength} />
        : <>
          <Slider name="Element count N" min={2} max={16} value={count} format={v => v + ' elements'} onChange={setCount} />
          <Slider name="Spacing d/λ" min={minSpacing} max={1.5} step={0.05} value={spacingUsed} format={v => fixed(v, 2) + ' λ'} onChange={setSpacing} />
          <Slider name="Scan angle θ₀ from broadside" min={-60} max={60} step={5} value={steer} format={v => v + '°'} onChange={setSteer} />
          <SelectControl label="Amplitude taper" value={taper} onChange={setTaper} options={Object.entries(tapers).map(([key, { label }]) => [key, label])} />
        </>}
      {showGain && <>
        <Slider name="Radiation efficiency" min={10} max={100} step={5} value={efficiency} format={v => v + '%'} onChange={setEfficiency} />
        <Slider name="Reflection magnitude |Γ|" min={0} max={0.9} step={0.05} value={reflection} format={v => fixed(v, 2)} onChange={setReflection} />
      </>}
      <SelectControl label="Scale" value={scale} onChange={setScale}
        options={[['db', 'Normalised dB (−30 to 0 dB)'], ['linear', 'Linear power']]} />
    </div>
    <Metrics items={metrics} />
    <Legend items={[['Total pattern (solid)', color.lime], ...(model.elementCut ? [['Single dipole element (dashed)', color.teal]] : []), ['Half-power directions (dashed radials)', color.amber]]} />
    <PolarPlot label={'Polar pattern cut in the plane of the axis. 0° is broadside, 90° is along the axis. Selected beam peak at ' + fixed(peakAngle, 2) + ' degrees, directivity ' + fixed(directivityDbi, 1) + ' dBi.'}
      series={polarSeries} scale={scale} floorDb={FLOOR_DB} sector={sector} />
    <Axes responsive label="Pattern against angle from broadside, in the plane of the antenna axis"
      xLabel="Angle from broadside (degrees)" yLabel={linear ? 'Relative power' : 'Relative level (dB)'}
      xDomain={[-90, 90]} yDomain={linear ? [0, 1] : [FLOOR_DB, 0]} xTicks={[-90, -60, -30, 0, 30, 60, 90]} compactXTicks={[-90, -45, 0, 45, 90]}
      yTicks={linear ? [0, 0.25, 0.5, 0.75, 1] : [-30, -20, -10, 0]}>
      {(x, y) => <Line points={toLevel(model.cartesian)} map={([a, v]) => [x(a), y(v)]} tone={color.lime} />}
    </Axes>
    <p className="lab-caption">Angles are measured in the plane that contains the wire or array axis. Zero degrees is the direction perpendicular to that axis and 90 degrees is along it.
      Currents on the dipole are sinusoidal and mutual coupling is ignored. Grating-lobe directions refer to the array factor. The element pattern can weaken or null those peaks. Collinear half-wave dipoles require at least 0.50 λ spacing. The array beam readouts follow the lobe containing the commanded scan direction. The strongest secondary peak is relative to that beam and can be a grating lobe. The plots use the strongest field in the full cut as their reference. The dB view draws levels below −30 dB at the floor. The linear view includes true zeros.</p>
    {showGain && <p className="lab-caption">Efficiency and mismatch scale gain while leaving the shape of this idealised pattern and its directivity fixed.</p>}
    <DataDisclosure caption="Selected angles in the axis-containing cut" columns={['Angle (°)', 'Relative power', 'Level (dB)']}
      rows={tableAngles.map(angle => {
        const field = model.cartesian[(angle + 90) * 4][1];
        const power = relativePower(field, strongest);
        const db = power === 0 ? '−∞ (null)' : fixed(10 * Math.log10(power), 2);
        return [angle, fixed(power, 4), db];
      })} />
    <DataDisclosure summary="Inspect beam landmarks" caption="Selected beam peak, half-power crossings and first nulls"
      columns={['Landmark', 'Angle (°)', 'Relative power']}
      rows={beamRows.map(([name, angle, power]) =>
        angle === null ? [name, 'None in this cut', '—'] : [name, fixed(angle, 2), fixed(power, 4)])} />
  </div>;
}
