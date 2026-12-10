import React, { useState } from 'react';
import { Axes, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Controls, DataTable, Lab, Range, Trace, metres, primary, secondary, warning } from './LabParts.jsx';
import { boresightRollError, densityQualityLevel, errorBudget, footprint, patternPoints, platformPresets, scanDensity, scanPatterns } from './scanning-models.js';

const base = { ...platformPresets.airborne, heightM: 1000, divergenceMrad: 0.5 };
const names = Object.fromEntries(Object.entries(platformPresets).map(([key, preset]) => [key, preset.name]));
const patterns = Object.fromEntries(Object.entries(scanPatterns).map(([key, pattern]) => [key, pattern.name]));

export function FootprintLab({ initialPlatform = 'custom' }) {
  const [platform, setPlatform] = useState(initialPlatform);
  const [inputs, setInputs] = useState(platformPresets[initialPlatform] ?? base);
  const [pattern, setPattern] = useState('zigzag');
  const [angle, setAngle] = useState((platformPresets[initialPlatform]?.fullAngleDeg ?? base.fullAngleDeg) / 2);
  const { heightM, fullAngleDeg, prfKHz, speedMs, scanHz, divergenceMrad } = inputs;
  const field = name => value => {
    setInputs(previous => ({ ...previous, [name]: value }));
    setPlatform('custom');
    if (name === 'fullAngleDeg') setAngle(previous => Math.min(previous, value / 2));
  };
  function choosePlatform(key) {
    setPlatform(key);
    if (key === 'custom') return;
    setInputs(platformPresets[key]);
    setAngle(platformPresets[key].fullAngleDeg / 2);
  }
  const params = { heightM, fullAngleDeg, prfHz: prfKHz * 1000, speedMs, scanHz, pattern };
  const density = scanDensity(params);
  const nadir = footprint(heightM, divergenceMrad, 0);
  const off = footprint(heightM, divergenceMrad, angle);
  const points = patternPoints(params);
  const extent = density.width / 2;
  const alongMax = Math.ceil(Math.max(...points.map(p => p[1])));
  const alongMin = pattern === 'elliptical' ? Math.floor(Math.min(...points.map(p => p[1]))) : 0;
  const radius = Math.max(0.25, Math.ceil(off.major * 2) / 4);
  const offset = heightM * Math.tan(angle * Math.PI / 180);
  return <Lab frame="Across-track and along-track ground axes · flat local surface, z = 0"
    note="A single flat pass at constant speed, with every emitted pulse assumed usable. Mean spacing does not describe each gap. The pattern plot shows a bounded sample with independently scaled axes. The two footprints at right angles to the view use the same scale and centre for comparison.">
    <Controls>
      <Choice label="Platform preset" value={platform} set={choosePlatform} options={{ custom: 'Custom geometry', ...names }} />
      <Choice label="Scan pattern" value={pattern} set={setPattern} options={patterns} />
      <Range label="Height above reference surface" value={heightM} set={field('heightM')} min={20} max={2000} step={20} unit="m" />
      <Range label="Full scan angle" value={fullAngleDeg} set={field('fullAngleDeg')} min={10} max={100} step={2} unit="°" />
      <Range label="Footprint angle from nadir" value={angle} set={setAngle} min={0} max={fullAngleDeg / 2} unit="°" />
      <Range label="Full beam divergence" value={divergenceMrad} set={field('divergenceMrad')} min={0.2} max={2} step={0.05} unit="mrad" />
      <Range label="Pulse repetition rate" value={prfKHz} set={field('prfKHz')} min={20} max={800} step={20} unit="kHz" />
      <Range label="Platform speed" value={speedMs} set={field('speedMs')} min={2} max={90} unit="m/s" />
      <Range label="Scan frequency" value={scanHz} set={field('scanHz')} min={10} max={120} step={5} unit="Hz" />
    </Controls>
    <Axes responsive label="Sampled pulses in the ground swath with the selected footprint position"
      xLabel="Across track (m)" yLabel="Along track (m)"
      xDomain={[-extent, extent]} yDomain={[alongMin, alongMax]} xTicks={[-Math.round(extent), 0, Math.round(extent)]}
      yTicks={[...new Set([alongMin, 0, alongMax])]}>
      {(x, y, top, bottom) => <>
        {points.map(([a, b], i) => <circle key={i} cx={x(a)} cy={y(b)} r="1.8" fill={primary} />)}
        <line x1={x(offset)} x2={x(offset)} y1={top} y2={bottom} stroke={secondary} strokeWidth="2" strokeDasharray="5 4" />
      </>}
    </Axes>
    <Axes square label="True-scale solid footprint ellipse against dashed nadir circle"
      xLabel="Across beam centre (m)" yLabel="Along (m)"
      xDomain={[-radius, radius]} yDomain={[-radius, radius]}
      xTicks={[-radius, 0, radius]} yTicks={[-radius, 0, radius]}>
      {(x, y) => <>
        <ellipse cx={x(0)} cy={y(0)} rx={x(off.major / 2) - x(0)} ry={y(0) - y(off.minor / 2)}
          fill="none" stroke={primary} strokeWidth="2" />
        <circle cx={x(0)} cy={y(0)} r={x(nadir.minor / 2) - x(0)}
          fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="5 4" />
      </>}
    </Axes>
    <Metrics items={[
      ['Swath width', metres(density.width)], ['Slant range', metres(off.range)],
      ['Footprint minor × major', off.minor.toFixed(3) + ' × ' + off.major.toFixed(3) + ' m'],
      ['Mean pulse density', density.density.toFixed(2) + ' pulses/m²'],
      ['Nominal pulse spacing', metres(density.nominalSpacing)],
      ['Density screening only', densityQualityLevel(density.density)],
      ['Mean along-track spacing', metres(density.alongSpacing)], ['Mean across-track spacing', metres(density.acrossSpacing)],
    ]} />
    <DataTable title="Inspect scan angles and footprint dimensions" headers={['Look', 'Ground offset (m)', 'Range (m)', 'Minor (m)', 'Major (m)']}
      rows={[
        ['Nadir', '0', nadir.range.toFixed(3), nadir.minor.toFixed(3), nadir.major.toFixed(3)],
        [angle + '°', offset.toFixed(3), off.range.toFixed(3), off.minor.toFixed(3), off.major.toFixed(3)],
      ]} />
  </Lab>;
}

export function UncertaintyLab({ initialRoll = 0 }) {
  const [height, setHeight] = useState(1000);
  const [angle, setAngle] = useState(20);
  const [range, setRange] = useState(2);
  const [pointing, setPointing] = useState(0.2);
  const [gnss, setGnss] = useState(3);
  const [roll, setRoll] = useState(initialRoll);
  const config = { heightM: height, sigmaRangeM: range / 100, sigmaAngleMrad: pointing, sigmaGnssZM: gnss / 100 };
  const at = scanAngleDeg => errorBudget({ ...config, scanAngleDeg });
  const result = at(angle);
  const angles = Array.from({ length: 71 }, (_, i) => i - 35);
  const curve = angles.map(deg => [deg, at(deg)]);
  const max = Math.ceil(Math.max(0.1, ...curve.flatMap(([, errors]) => [errors.horizontal, errors.vertical])) * 10) / 10;
  const bias = boresightRollError(height, angle, roll);
  const limit = Math.max(0.05, Math.ceil(Math.abs(boresightRollError(height, 35, roll)) * 20) / 20);
  return <Lab frame="Local east, north, up; site benchmark for height · cross-track plane"
    note="Flat ground, small angular errors and independent centred scatter. Horizontal here is cross-track, with no position error specified in that axis. The dotted 0.10 m line is the measured QL1/QL2 non-vegetated accuracy guide, shown only for scale. The signed fixed roll is outside the random budget.">
    <Controls>
      <Range label="Altitude above ground" value={height} set={setHeight} min={100} max={2000} step={100} unit="m" />
      <Range label="Signed scan angle" value={angle} set={setAngle} min={-35} max={35} unit="°" />
      <Range label="Range scatter" value={range} set={setRange} min={0.5} max={10} step={0.5} unit="cm" />
      <Range label="Pointing and attitude scatter" value={pointing} set={setPointing} min={0} max={1} step={0.05} unit="mrad" />
      <Range label="Vertical GNSS scatter" value={gnss} set={setGnss} min={0} max={15} unit="cm" />
      <Range label="Fixed boresight roll" value={roll} set={setRoll} min={-0.6} max={0.6} step={0.05} unit="mrad" />
    </Controls>
    <Axes responsive label="Cross-track scatter solid, vertical scatter dashed, 0.10 metre guide dotted"
      xLabel="Scan angle (°)" yLabel="Scatter (m)"
      xDomain={[-35, 35]} yDomain={[0, max]} xTicks={[-35, -20, 0, 20, 35]} yTicks={[0, max / 2, max]}>
      {(x, y, top, bottom) => <>
        <Trace values={curve.map(([a, v]) => [a, v.horizontal])} x={x} y={y} />
        <Trace values={curve.map(([a, v]) => [a, v.vertical])} x={x} y={y} tone={secondary} dash="6 4" />
        <Trace values={[[-35, 0.1], [35, 0.1]]} x={x} y={y} tone={warning} dash="2 4" />
        <line x1={x(angle)} x2={x(angle)} y1={top} y2={bottom} stroke="var(--chart-axis)" strokeDasharray="3 4" />
      </>}
    </Axes>
    <Axes responsive label="Signed systematic height error from fixed boresight roll" xLabel="Scan angle (°)" yLabel="Roll shift (m)"
      xDomain={[-35, 35]} yDomain={[-limit, limit]} xTicks={[-35, -20, 0, 20, 35]} yTicks={[-limit, 0, limit]}>
      {(x, y) => <>
        <Trace values={angles.map(a => [a, boresightRollError(height, a, roll)])} x={x} y={y} />
        <circle cx={x(angle)} cy={y(bias)} r="3.5" fill={secondary} />
      </>}
    </Axes>
    <Metrics items={[
      ['Slant range', metres(result.range)], ['Cross-track scatter', metres(result.horizontal)],
      ['Vertical scatter', metres(result.vertical)], ['Largest vertical term', result.dominant],
      ['Fixed roll height shift', metres(bias)], ['Scatter relative to 0.10 m guide', result.vertical <= 0.1 ? 'At or below guide' : 'Above guide'],
    ]} />
    <DataTable title="Inspect uncertainty components" headers={['Scan angle', 'Range z (m)', 'Pointing z (m)', 'GNSS z (m)', 'Total z (m)', 'Across (m)', 'Roll shift (m)']}
      rows={[...new Set([angle, -30, 0, 10, 20, 30])].map(value => {
        const { terms, horizontal, vertical } = at(value);
        return [value + '°', ...[terms.rangeVertical, terms.pointingVertical, terms.gnssVertical, vertical, horizontal,
          boresightRollError(height, value, roll)].map(sample => sample.toFixed(4))];
      })} />
  </Lab>;
}
