import React, { useId, useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow, Dimension, DualStage, Lab, ModelPlot, PlaybackBar, PlotStage, Schematic, Select, Text, blue, primary, tone, usePlayhead,
} from './LabParts.jsx';
import { wellLevels, wellProfile } from './models.js';

const widths = [1, 1.5, 2, 3, 4, 6, 10, 100, 1000, 10000];
const masses = [['1', 'Free electron'], ['0.13', '0.13 × electron mass']];
const fmt = value => value < 0.0001 ? value.toExponential(3) : value.toFixed(4);
const short = value => (value < 0.001 ? value.toExponential(1) : value.toPrecision(2)) + ' eV';
const period = 2 * Math.PI;

/** Hard-wall well with the first two standing waves. Drawn width follows log₁₀ of the real width. */
function Well({ width, levels, phase }) {
  const hatch = useId().replace(/:/g, '');
  const span = 60 + Math.log10(width) / 4 * 130;
  const left = 160 - span / 2;
  const right = 160 + span / 2;
  const floor = 246;
  const rows = [[1, floor - 40, blue, '2 3', levels.first], [2, floor - 160, primary, undefined, levels.second]];
  const wave = (n, base, quantity) => Array.from({ length: 49 }, (_, index) => {
    const s = index / 48;
    return [left + s * span, base - 26 * wellProfile(n, s, phase)[quantity]];
  }).map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
  return <Schematic width={360} height={300}
    label={`Hard-wall well ${width} nanometres wide with level 1 at ${short(levels.first)} and level 2 at ${short(levels.second)}. Energy is relative to level 1. Level 2 has four times the energy. The shaded probability density stays fixed as the real part oscillates. Width is schematic.`}>
    <defs>
      <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="7" stroke={tone.axis} strokeWidth="2.2" />
      </pattern>
    </defs>
    <rect x={left - 16} y={40} width={16} height={floor - 40} fill={`url(#${hatch})`} />
    <rect x={right} y={40} width={16} height={floor - 40} fill={`url(#${hatch})`} />
    <path d={`M${left} 40V${floor}H${right}V40`} fill="none" stroke={tone.ink} strokeWidth={2.2} />
    <Text x={left - 8} y={32} anchor="middle" size={12.5} weight={500} fill={tone.muted}>wall</Text>
    <Arrow x1={18} y1={floor} x2={18} y2={50} color={tone.muted} width={1.5} />
    <Text x={24} y={40} size={13} weight={600} fill={tone.muted}>E/E₁</Text>
    {rows.map(([n, base, stroke, dash, energy]) => <g key={n}>
      <line x1={left} x2={right} y1={base} y2={base} stroke={stroke} strokeWidth={1.4} strokeOpacity={0.55} />
      <polygon points={wave(n, base, 'density')} fill={stroke} fillOpacity={0.24} />
      <polyline points={wave(n, base, 'real')} fill="none" stroke={stroke} strokeWidth={2.6}
        strokeDasharray={dash} strokeLinejoin="round" />
      <Text x={right + 18} y={base - 3} anchor="start" size={13.5} weight={700} fill={stroke}>{'n = ' + n}</Text>
      <Text x={right + 18} y={base + 14} anchor="start" size={12.5} mono weight={500} fill={tone.muted}>{short(energy)}</Text>
    </g>)}
    <Arrow x1={left + span * 0.25} y1={floor - 42} x2={left + span * 0.25} y2={floor - 158} color="var(--chart-warning)" width={1.8} doubleEnded />
    <Text x={left + span * 0.25 + 6} y={floor - 96} anchor="start" size={12.5} weight={600} fill={tone.signal}>3 × E₁</Text>
    <Dimension x1={left} y1={floor + 6} x2={right} y2={floor + 6} offset={14} label={'L = ' + width + ' nm'} size={13} />
    <Text x={160} y={292} size={12.5} weight={500} fill={tone.muted}>schematic width · read L in nm</Text>
  </Schematic>;
}

export default function Confinement() {
  const [index, setIndex] = useState(2);
  const [mass, setMass] = useState('1');
  const clock = usePlayhead({ duration: period, rate: 1.6, initial: 0, loop: true, step: period / 16 });
  const width = widths[index];
  const result = wellLevels(width, Number(mass));
  const samples = Array.from({ length: 41 }, (_, step) => {
    const logWidth = step / 10;
    return [logWidth, wellLevels(10 ** logWidth, Number(mass))];
  });
  const axes = {
    label: 'Confinement energy against width on logarithmic scales',
    xLabel: 'log₁₀ width (nm)', yLabel: 'log₁₀ energy (eV)',
    xDomain: [0, 4], yDomain: [-9, 2], xTicks: [0, 1, 2, 3, 4], compactXTicks: [0, 1, 2, 3, 4],
    yTicks: [-9, -6, -3, 0, 2],
  };
  const series = [
    { label: 'Ideal level 1, dotted', tone: blue, dash: '2 3', values: samples.map(([x, levels]) => [x, Math.log10(levels.first)]) },
    { label: 'Ideal level 2, dashed', tone: primary, values: samples.map(([x, levels]) => [x, Math.log10(levels.second)]) },
  ];
  // Thermal energy kT at 300 K is about 0.0259 eV, a common yardstick for resolving levels.
  const large = result.spacing >= 0.0259;
  return <Lab
    controls={<>
      <Slider name="Well width" value={index} onChange={setIndex} min={0} max={widths.length - 1} format={i => widths[i] + ' nm'} />
      <Select name="Carrier mass" value={mass} onChange={setMass} options={masses} />
    </>}
    scope="The reference 0.0259 eV is the thermal energy scale at 300 K. In the formula n counts the level, h is Planck’s constant, m is carrier mass and L is width. Eₙ is the level energy. Halving the width multiplies every level by four. The well shows energy relative to level 1. On the log graph, one unit means a factor of ten. Play the clock to see the real part of each wave oscillate. Level 2 cycles four times as fast. Each shaded shape shows relative probability density, which stays fixed even when the line goes flat. Read the energy and spacing in electronvolts below the plot. Finite barriers and electron–hole interactions are outside this model."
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
    <DualStage>
      <PlotStage formula="Eₙ = n² h² / (8 m L²)" status={large ? 'Gap > 0.0259 eV' : 'Gap < 0.0259 eV'}
        tone={large ? 'success' : 'signal'} captionLeft="Line: real part · shading: probability density">
        <Well width={width} levels={result} phase={clock.time} />
        <div className="materials-stage-foot">
          <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onReset={clock.reset}
            onStep={clock.step} stepLabel="Advance phase"
            readout={'Level 1 phase ' + Math.round(clock.time / period * 360) + '°'} />
        </div>
      </PlotStage>
      <PlotStage formula="slope −2 on log axes" status={'L = ' + width + ' nm'}>
        <ModelPlot axes={axes} series={series} height={262}
          active={[result.first, result.second].map((energy, level) => ({
            label: 'Selected level ' + (level + 1) + ' at ' + fmt(energy) + ' eV', x: Math.log10(width), y: Math.log10(energy),
            fill: level ? primary : blue,
          }))} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
