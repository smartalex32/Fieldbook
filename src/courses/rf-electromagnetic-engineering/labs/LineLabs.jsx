import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { impedance, inputReflection, reflection, reflectionMetrics, standingExtrema, standingVoltage } from './models.js';

const resistanceGrid = [0.2, 0.5, 1, 2, 5];
const reactanceGrid = [-5, -2, -1, -0.5, -0.2, 0.2, 0.5, 1, 2, 5];
const samples = Array.from({ length: 101 }, (_, index) => index / 100);

function useLoad() {
  const [resistance, setResistance] = useState(100);
  const [reactance, setReactance] = useState(0);
  return { resistance, reactance, setResistance, setReactance };
}

function LoadControls({ resistance, reactance, setResistance, setReactance, children }) {
  return <div className="lab-controls">
    <Slider name="Load resistance (Ω)" min={0} max={200} step={5} value={resistance} onChange={setResistance} />
    <Slider name="Load reactance (Ω)" min={-100} max={100} step={5} value={reactance} onChange={setReactance} />
    {children}
  </div>;
}

function metric(value, digits, suffix = '') {
  return Number.isFinite(value) ? value.toFixed(digits) + suffix : '∞' + suffix;
}

export function StandingWaveLab() {
  const load = useLoad();
  const gamma = reflection(load.resistance, load.reactance);
  const { powerFraction, vswr, returnLossDb } = reflectionMetrics(gamma);
  const { maximum, minimum, maxAt, minAt } = standingExtrema(gamma);
  const describe = (voltage, distance) => metric(voltage, 2, ' V') + ' at ' + metric(distance, 3, ' λ');
  return <div className="extra-lab">
    <LoadControls {...load} />
    <Axes square label="Standing-wave peak voltage versus distance from the load"
      xLabel="Distance toward source (λ)" yLabel="Peak voltage (V)"
      xDomain={[0, 0.5]} yDomain={[0, 2.1]} xTicks={[0, 0.125, 0.25, 0.375, 0.5]} yTicks={[0, 0.5, 1, 1.5, 2]}>
      {(x, y) => <polyline fill="none" stroke={color.lime} strokeWidth="2.5"
        points={samples.map(sample => x(sample / 2) + ',' + y(standingVoltage(gamma, sample / 2))).join(' ')} />}
    </Axes>
    <Metrics items={[
      ['Reflected power', metric(100 * powerFraction, 1, '%')],
      ['VSWR', metric(vswr, 2)],
      ['Return loss', metric(returnLossDb, 2, ' dB')],
      ['First maximum', maxAt === null ? 'No standing wave' : describe(maximum, maxAt)],
      ['First minimum', minAt === null ? 'Flat 1.00 V envelope' : describe(minimum, minAt)],
    ]} />
    <p className="lab-caption">Uniform lossless 50 Ω line, passive load and fixed 1 V peak incident wave. The plot shows the voltage magnitude envelope. A lossless purely reactive load reflects all incident power.</p>
  </div>;
}

function SmithPlot({ load, input, distance }) {
  const centre = 150;
  const radius = 112;
  const x = value => centre + radius * value;
  const y = value => centre - radius * value;
  const rotation = samples.map(sample => inputReflection(load, sample * distance));
  const points = pairs => pairs.map(([real, imaginary]) => x(real) + ',' + y(imaginary)).join(' ');

  return <figure className="lab-figure extra-plot square-plot">
    <svg viewBox="0 0 300 300" role="img" aria-label="50 ohm Smith chart with load, input and the rotation between their reflection coefficients">
      <g fill="none" stroke="var(--line)" strokeWidth="1">
        <circle cx={centre} cy={centre} r={radius} />
        <path d={'M38 150H262'} />
        {resistanceGrid.map(r => <circle key={r} cx={x(r / (1 + r))} cy={centre} r={radius / (1 + r)} />)}
        {reactanceGrid.map(reactance => <polyline key={reactance} points={points(samples.map(fraction =>
          fraction === 1 ? [1, 0] : reflection(fraction / (1 - fraction), reactance, 1),
        ))} />)}
      </g>
      <g fill="var(--text)" fontSize="12" textAnchor="middle">
        <text x="150" y="25">+j reactance</text>
        <text x="150" y="282">−j reactance</text>
        <text x="31" y="168">Short</text>
        <text x="265" y="168">Open</text>
        {resistanceGrid.map(r => <text key={r} x={x((r - 1) / (r + 1))} y="168">{r}</text>)}
      </g>
      <polyline points={points(rotation)} fill="none" stroke={color.teal} strokeWidth="2" />
      <circle cx={x(load[0])} cy={y(load[1])} r="6" stroke={color.lime} strokeWidth="2" fill="var(--plot)" />
      <rect x={x(input[0]) - 3} y={y(input[1]) - 3} width="6" height="6" fill={color.teal} />
    </svg>
  </figure>;
}

export function SmithLab() {
  const load = useLoad();
  const [distance, setDistance] = useState(0);
  const gamma = reflection(load.resistance, load.reactance);
  const input = inputReflection(gamma, distance);
  const [r, x] = impedance(input);
  const impedanceLabel = Number.isFinite(r) && Number.isFinite(x)
    ? Math.abs(r).toFixed(1) + (x < -0.05 ? ' − j' : ' + j') + Math.abs(x).toFixed(1) + ' Ω'
    : 'Open circuit';
  return <div className="extra-lab">
    <LoadControls {...load}>
      <Slider name="Distance toward source (λ)" min={0} max={0.5} step={0.005} value={distance}
        format={value => value.toFixed(3)} onChange={setDistance} />
    </LoadControls>
    <SmithPlot load={gamma} input={input} distance={distance} />
    <Legend items={[['Load (circle)', color.lime], ['Input (square) and path', color.teal]]} />
    <Metrics items={[
      ['Input impedance', impedanceLabel],
      ['Reflection magnitude', Math.hypot(...input).toFixed(3)],
      ['Reference-plane rotation', metric(-720 * distance, 1, '°')],
    ]} />
    <p className="lab-caption">Lossless uniform line and fixed 50 Ω real reference. The real-axis labels show normalised resistance. The +j and −j grid arcs use reactance magnitudes of 0.2, 0.5, 1, 2 and 5 times 50 Ω. Load and input coincide at zero distance.</p>
  </div>;
}
