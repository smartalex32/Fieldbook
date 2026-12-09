import React, { useCallback, useMemo, useState } from 'react';
import { Axes, Colorbar, Legend, Metrics, Raster, Slider, color, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import { bands, cutoffHz, modeList, modes, propagation, singleModeWindow, transverseField } from './waveguide-models.js';
import { DataDisclosure, Line, SelectControl, fixed } from './plots.jsx';

// Sequential, colour-vision-safe ramp from the shared visual contract.
const palette = [[12, 24, 48], [32, 76, 112], [96, 132, 126], [186, 178, 108], [248, 231, 116]];
const frequencyRange = [4, 26];
const sweepGhz = Array.from({ length: 111 }, (_, i) => frequencyRange[0] + i * 0.2);
const inFrequencyRange = ghz => ghz >= frequencyRange[0] && ghz <= frequencyRange[1];
const WIDTH = 96;

export default function WaveguideLab({ initialBand = 'wr90', initialMode = 'TE10', initialFrequency = 10 }) {
  const [bandKey, setBandKey] = useState(initialBand);
  const [modeKey, setModeKey] = useState(initialMode);
  const [frequency, setFrequency] = useState(initialFrequency);
  const band = bands[bandKey];
  const mode = modes.find(candidate => candidate.key === modeKey);
  const geometry = { a: band.a, b: band.b, m: mode.m, n: mode.n, kind: mode.kind };
  const height = Math.max(24, Math.round(WIDTH * band.b / band.a));

  const model = useMemo(() => {
    const at = propagation({ ...geometry, frequencyHz: frequency * 1e9 });
    const curves = sweepGhz.map(f => ({ f, p: propagation({ ...geometry, frequencyHz: f * 1e9 }) }));
    const phase = curves.filter(({ p }) => p.propagates).map(({ f, p }) => [f, Math.min(3, p.phaseVelocityOverC)]);
    const group = curves.filter(({ p }) => p.propagates).map(({ f, p }) => [f, p.groupVelocityOverC]);
    const window = singleModeWindow(band);
    const list = modeList({ a: band.a, b: band.b, limitHz: 2.6 * window.lowHz });
    return { at, phase, group, window, list };
  }, [bandKey, modeKey, frequency]);

  const draw = useCallback((col, row) => {
    const value = transverseField(geometry, (col + 0.5) / WIDTH, (row + 0.5) / height);
    const [r, g, b] = interpolatePalette(palette, Math.min(1, Math.max(0, value)));
    return [r, g, b];
  }, [bandKey, modeKey, height]);

  const { at } = model;
  const status = at.propagates ? 'Propagating' : at.atCutoff ? 'At cutoff' : 'Evanescent (f < fc)';
  const fieldSample = (u, v) => fixed(transverseField(geometry, u, v), 3);
  const markers = [['TE10', 1, 0], ['TE20', 2, 0], ['TE01', 0, 1]].map(([name, m, n]) => [name, cutoffHz({ ...band, m, n }) / 1e9]);

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <SelectControl label="Waveguide band" value={bandKey} onChange={setBandKey} options={Object.entries(bands).map(([key, { label }]) => [key, label])} />
      <SelectControl label="Mode" value={modeKey} onChange={setModeKey} options={modes.map(({ key }) => [key, key + (key === 'TE10' ? ' (dominant)' : '')])} />
      <Slider name="Operating frequency f" min={frequencyRange[0]} max={frequencyRange[1]} step={0.5} value={frequency} format={v => fixed(v, 1) + ' GHz'} onChange={setFrequency} />
    </div>
    <Metrics items={[
      ['Cutoff fc', fixed(at.fc / 1e9, 3) + ' GHz'],
      ['Status', status],
      ['vp / c and vg / c', at.propagates ? fixed(at.phaseVelocityOverC, 4) + ' and ' + fixed(at.groupVelocityOverC, 4) : '—'],
      ['Guide wavelength λg', at.propagates ? fixed(at.guideWavelength * 1000, 2) + ' mm' : '—'],
      [at.propagates ? 'Wave impedance' : 'Axial attenuation', at.propagates ? fixed(at.waveImpedance, 1) + ' Ω' : fixed(at.attenuationDbPerMm, 3) + ' dB/mm'],
    ]} />
    <Raster width={WIDTH} height={height}
      label={'Magnitude of the transverse electric field of the ' + modeKey + ' mode across the ' + fixed(band.a * 1000, 2) + ' by ' + fixed(band.b * 1000, 2) + ' millimetre cross-section. Brighter is stronger. The tangential electric field is zero at a conducting wall. A normal component can remain.'}
      draw={draw} />
    <Colorbar palette={palette} labels={['0 (null)', 'Relative |E| in the cross-section', 'Peak']} />
    <Legend items={[['Phase velocity vp/c (solid, above 1)', color.lime], ['Group velocity vg/c (dashed, below 1)', color.teal], ['Cutoff of TE10, TE20 and TE01 (vertical dotted)', color.muted]]} />
    <Axes responsive label={'Phase and group velocity of the ' + modeKey + ' mode divided by c against frequency, with in-range mode cutoffs marked'}
      xLabel="Frequency (GHz)" yLabel="Velocity / c" xDomain={frequencyRange} yDomain={[0, 3]}
      xTicks={[4, 8, 12, 16, 20, 24]} compactXTicks={[5, 12, 19, 26]} yTicks={[0, 1, 2, 3]}>
      {(x, y) => <>
        {markers.map(([name, ghz]) => inFrequencyRange(ghz) && <line key={name} x1={x(ghz)} x2={x(ghz)} y1={y(0)} y2={y(3)} stroke={color.muted} strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />)}
        {model.phase.length > 1 && <Line points={model.phase} map={([f, v]) => [x(f), y(v)]} tone={color.lime} />}
        {model.group.length > 1 && <Line points={model.group} map={([f, v]) => [x(f), y(v)]} tone={color.teal} dash="6 4" />}
        <line x1={x(frequency)} x2={x(frequency)} y1={y(0)} y2={y(3)} stroke={color.amber} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </>}
    </Axes>
    <p className="lab-caption">The typical recommended band for this size is {band.recommended[0]}–{band.recommended[1]} GHz. Rectangular guide model with perfectly conducting walls, an air fill and a single mode at a time. Cutoff key, in GHz: {markers.map(([name, ghz]) => name + ' ' + fixed(ghz, 3) + (inFrequencyRange(ghz) ? '' : ' (outside plot)')).join(', ')}.
      Phase velocity is clipped at 3 c for display and has no meaning as a signal speed. The theoretical single-mode window lies strictly between {fixed(model.window.lowHz / 1e9, 3)} and {fixed(model.window.highHz / 1e9, 3)} GHz.</p>
    <DataDisclosure caption={'Normalised transverse electric field samples for ' + modeKey} columns={['x / a', 'y / b', 'Relative |Et|']}
      rows={[0, 0.25, 0.5, 0.75, 1].flatMap(u => [0, 0.5, 1].map(v => [u, v, fieldSample(u, v)]))} />
    <DataDisclosure summary="Inspect the mode cutoff table" caption={'Modes with cutoff below ' + fixed(2.6 * model.window.lowHz / 1e9, 1) + ' GHz'} columns={['Mode', 'Cutoff (GHz)', 'Plot range', 'At ' + fixed(frequency, 1) + ' GHz']}
      rows={model.list.map(({ key, fc }) => [key, fixed(fc / 1e9, 3), inFrequencyRange(fc / 1e9) ? 'In range' : 'Outside plot', fc < frequency * 1e9 ? 'Propagates' : fc === frequency * 1e9 ? 'At cutoff' : 'Evanescent'])} />
  </div>;
}
