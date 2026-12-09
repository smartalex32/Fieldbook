import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { abs, arg } from './complex.js';
import { evaluateNetwork, magnitudeDb, networks, normalisedDelay, sweep } from './network-models.js';
import { DataDisclosure, Line, SelectControl, dbText, fixed } from './plots.jsx';

const parameterSpec = {
  quarter: { name: 'Load impedance ZL', min: 25, max: 200, step: 5, format: v => v + ' Ω', initial: 100 },
  butterworth: { name: 'Filter order N', min: 3, max: 7, step: 2, format: v => v + ' poles', initial: 3 },
  chebyshev: { name: 'Filter order N', min: 3, max: 7, step: 2, format: v => v + ' poles', initial: 3 },
  pad: { name: 'Pad attenuation', min: 0, max: 20, step: 1, format: v => v + ' dB', initial: 6 },
};
const tableRatios = [0.2, 0.5, 0.8, 1, 1.2, 1.5, 2];

export default function SParameterLab({ initialNetwork = 'quarter' }) {
  const [network, setNetwork] = useState(initialNetwork);
  const [marker, setMarker] = useState(1);
  const [parameters, setParameters] = useState(() => Object.fromEntries(Object.entries(parameterSpec).map(([key, spec]) => [key, spec.initial])));
  const [shift, setShift] = useState(0);
  const spec = parameterSpec[network];
  const parameter = parameters[network];
  const data = useMemo(() => sweep({ network, parameter }), [network, parameter]);
  const settings = { network, ratio: marker, parameter, referenceShiftTheta: 2 * Math.PI * shift };
  const s = evaluateNetwork(settings);
  const unshifted = evaluateNetwork({ ...settings, referenceShiftTheta: 0 });
  const delay = normalisedDelay(settings);
  const s11 = abs(s.s11);
  const s21 = abs(s.s21);
  const power = s11 ** 2 + s21 ** 2;
  const deg = z => abs(z) < 1e-12 ? 'Undefined at a null' : fixed(arg(z) * 180 / Math.PI, 1).replace('-', '−') + '°';
  const loss = value => value < 1e-12 ? '∞ dB' : dbText(Math.max(0, -20 * Math.log10(value)), 2);
  const caption = network === 'quarter'
    ? 'Port 1 is 50 Ω. Port 2 has the reference impedance ZL, and the line impedance is √(50 ZL) = ' + fixed(Math.sqrt(50 * parameter), 1) + ' Ω, a quarter wavelength long at f₀.'
    : network === 'pad' ? 'Both ports are 50 Ω. A resistive pad is flat in frequency and dissipates the power that is not transmitted.'
      : 'Both ports are 50 Ω. Elements are ideal and lossless, the first element is a shunt capacitor, and the edge frequency f₀ is the −3.01 dB point (Butterworth) or the end of the 0.5 dB ripple band (Chebyshev).';

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <SelectControl label="Two-port network" value={network} onChange={setNetwork} options={Object.entries(networks).map(([key, { label }]) => [key, label])} />
      <Slider name="Frequency marker f / f₀" min={0.2} max={2} step={0.05} value={marker} format={v => fixed(v, 2) + ' f₀'} onChange={setMarker} />
      <Slider name={spec.name} min={spec.min} max={spec.max} step={spec.step} value={parameter} format={spec.format}
        onChange={value => setParameters(current => ({ ...current, [network]: value }))} />
      <Slider name="Port-1 reference-plane shift" min={0} max={0.5} step={0.025} value={shift} format={v => fixed(v, 3) + ' λ at f₀'} onChange={setShift} />
    </div>
    <Metrics items={[
      ['Return loss (−20 log₁₀ |S11|)', loss(s11)],
      ['Insertion loss (−20 log₁₀ |S21|)', loss(s21)],
      ['|S11|² + |S21|² (port 1 driven)', fixed(power, 4)],
      ['Dissipated power', fixed(100 * Math.max(0, 1 - power), 1) + ' %'],
      ['Reflection phase ∠S11', deg(s.s11)],
      ['Transmission phase ∠S21', deg(s.s21)],
      ['Group delay × f₀', fixed(delay, 3)],
    ]} />
    <Legend items={[['|S21| transmission (solid)', color.teal], ['|S11| reflection (dashed)', color.lime], ['Marker (vertical)', color.amber]]} />
    <Axes responsive label="Magnitudes of S11 and S21 in decibels against frequency relative to f0"
      xLabel="Frequency f / f₀" yLabel="Magnitude (dB)" xDomain={[0.2, 2]} yDomain={[-40, 2]}
      xTicks={[0.2, 0.6, 1, 1.4, 1.8]} compactXTicks={[0.2, 1, 1.8]} yTicks={[-40, -30, -20, -10, 0]}>
      {(x, y) => <>
        <Line points={data.map(d => [d.ratio, d.s21Db])} map={([r, v]) => [x(r), y(Math.max(-40, v))]} tone={color.teal} />
        <Line points={data.map(d => [d.ratio, d.s11Db])} map={([r, v]) => [x(r), y(Math.max(-40, v))]} tone={color.lime} dash="6 4" />
        <line x1={x(marker)} x2={x(marker)} y1={y(-40)} y2={y(2)} stroke={color.amber} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </>}
    </Axes>
    <p className="lab-caption">{caption} Moving port 1 toward the source adds a lossless line matched to the port reference. For electrical length θ, the phase shifts are −2θ for S11 and −θ for S21. The magnitudes stay fixed. The chart floors magnitudes at −40 dB. The table shows magnitudes down to −60 dB. Group delay is reported in periods of the design frequency (delay × f₀).</p>
    <DataDisclosure caption="Swept S-parameter magnitudes" columns={['f / f₀', '|S11| (dB)', '|S21| (dB)']}
      rows={[...tableRatios.map(r => {
        const e = evaluateNetwork({ network, ratio: r, parameter });
        return [fixed(r, 2), dbText(magnitudeDb(e.s11), 1), dbText(magnitudeDb(e.s21), 1)];
      }), ['Marker ' + fixed(marker, 2), dbText(magnitudeDb(s.s11), 2), dbText(magnitudeDb(s.s21), 2)]]} />
    <DataDisclosure summary="Compare phase at the frequency marker" caption={'Phase at ' + fixed(marker, 2) + ' f₀, wrapped to ±180°'}
      columns={['Coefficient', 'Original plane', 'Shifted plane']}
      rows={['s11', 's21'].map(key => [key.toUpperCase(), deg(unshifted[key]), deg(s[key])])} />
  </div>;
}
