import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { firstOrderStep, rcLowPass, seriesRlcFilter, seriesRlcOvershoot, seriesRlcParameters, seriesRlcStep, sinusoidalPower } from './models.js';

const capacitance = 100e-6;
const inductance = 10e-3;
const frequencyPlotFloor = -50;
const decibels = magnitude => 20 * Math.log10(magnitude);
const plottedDecibels = magnitude => Math.max(frequencyPlotFloor, decibels(magnitude));
const timeTicks = {
  rc: [0, 5, 10, 15, 20, 25, 30],
  rl: [0, 2, 4, 6, 8, 10, 12],
  rlc: [0, 10, 20, 30, 40, 50],
};

function sampledPath(projectX, projectY, maximum, fn) {
  const intervals = 250;
  return Array.from({ length: intervals + 1 }, (_, index) => {
    const input = index * maximum / intervals;
    return (index === 0 ? 'M' : 'L') + projectX(input) + ' ' + projectY(fn(input));
  }).join(' ');
}

export function TransientLab({ initialMode = 'rc' }) {
  const [mode, setMode] = useState(initialMode);
  const [resistance, setResistance] = useState(10);
  const timeConstant = mode === 'rl' ? inductance / resistance : resistance * capacitance;
  const parameters = seriesRlcParameters(resistance, inductance, capacitance);
  const fraction = mode === 'rlc'
    ? milliseconds => seriesRlcStep(milliseconds / 1000, parameters)
    : milliseconds => firstOrderStep(milliseconds / 1000, timeConstant, 0, 1);
  const ticks = timeTicks[mode];
  const finalState = mode === 'rl' ? (5 / resistance).toFixed(3) + ' A' : '5.00 V';
  const overshoot = seriesRlcOvershoot(parameters);
  return <div className="extra-lab">
    <label className="lab-control">
      <span>Circuit topology</span>
      <select value={mode} onChange={event => setMode(event.target.value)}>
        <option value="rc">RC capacitor voltage</option>
        <option value="rl">RL inductor current</option>
        <option value="rlc">Series RLC capacitor voltage</option>
      </select>
    </label>
    <Slider name="Series resistance" value={resistance} min={5} max={50} format={value => value + ' Ω'} onChange={setResistance} />
    <Axes responsive label="Step response as a fraction of the final state" xLabel="Time (ms)" yLabel="Fraction of final value"
      xTicks={ticks} yTicks={[0, 0.5, 1, 1.5, 2]} xDomain={[0, ticks.at(-1)]} yDomain={[0, 2]}>
      {(x, y) => <>
        <path d={`M${x(0)} ${y(1)}H${x(ticks.at(-1))}`} stroke={color.muted} strokeDasharray="6 4" />
        <path d={sampledPath(x, y, ticks.at(-1), fraction)} fill="none" stroke={color.lime} strokeWidth="3" />
        {mode !== 'rlc' && <circle cx={x(1000 * timeConstant)} cy={y(1 - Math.exp(-1))} r="5" fill={color.teal} />}
      </>}
    </Axes>
    <Metrics items={mode === 'rlc'
      ? [['Final state', finalState], ['Damping', parameters.damping], ['Critical resistance', parameters.criticalResistance.toFixed(1) + ' Ω'],
        ['Overshoot above final value', (100 * overshoot).toFixed(1) + '%']]
      : [['Final state', finalState], ['Time constant', (1000 * timeConstant).toFixed(2) + ' ms'], ['Fraction at one time constant', '63.2%']]} />
    <p className="lab-caption">Ideal 5 V step with zero initial stored energy, L = 10 mH and C = 100 µF where present. The dashed line is the final value.</p>
  </div>;
}

export function PhasorLab({ initialLag = 30, showPower = false }) {
  const [lag, setLag] = useState(initialLag);
  const [voltage, setVoltage] = useState(5);
  const [current, setCurrent] = useState(0.4);
  const power = sinusoidalPower(voltage, current, lag);
  const lagRadians = lag * Math.PI / 180;
  return <div className="extra-lab">
    <Slider name="RMS voltage" value={voltage} min={1} max={10} step={0.5} format={value => value.toFixed(1) + ' V'} onChange={setVoltage} />
    <Slider name="RMS current" value={current} min={0.1} max={2} step={0.1} format={value => value.toFixed(1) + ' A'} onChange={setCurrent} />
    <Slider name="Current lag" value={lag} min={-90} max={90} step={5} format={value => value + '°'} onChange={setLag} />
    <Legend items={[[ 'Voltage reference', color.lime ], [ 'Current', color.teal ]]} />
    <Axes responsive label="Voltage and current sinusoids normalised by their peak values"
      xLabel="Time (cycles)" yLabel="Fraction of peak" xTicks={[0, 0.25, 0.5, 0.75, 1, 1.25]}
      yTicks={[-1, -0.5, 0, 0.5, 1]} xDomain={[0, 1.25]} yDomain={[-1.1, 1.1]}>
      {(x, y) => <>
        <path d={sampledPath(x, y, 1.25, t => Math.cos(2 * Math.PI * t))} fill="none" stroke={color.lime} strokeWidth="3" />
        <path d={sampledPath(x, y, 1.25, t => Math.cos(2 * Math.PI * t - lagRadians))} fill="none" stroke={color.teal} strokeWidth="3" strokeDasharray="6 3" />
      </>}
    </Axes>
    <Axes square label="Unit-length voltage and current phasors showing relative phase"
      xLabel="Real" yLabel="Imaginary" xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]}
      xDomain={[-1.15, 1.15]} yDomain={[-1.15, 1.15]}>
      {(x, y) => <>
        <path d={`M${x(0)} ${y(0)}H${x(1)}`} stroke={color.lime} strokeWidth="4" />
        <path d={`M${x(0)} ${y(0)}L${x(Math.cos(lagRadians))} ${y(-Math.sin(lagRadians))}`} stroke={color.teal} strokeWidth="3" strokeDasharray="6 3" />
        <circle cx={x(1)} cy={y(0)} r="5" fill={color.lime} />
        <circle cx={x(Math.cos(lagRadians))} cy={y(-Math.sin(lagRadians))} r="3" fill={color.teal} />
      </>}
    </Axes>
    <Metrics items={[
      ['Voltage peak', (voltage * Math.SQRT2).toFixed(2) + ' V'],
      ['Current peak', (current * Math.SQRT2).toFixed(2) + ' A'],
    ]} />
    {showPower && <Metrics items={[
      ['Active power', power.active.toFixed(2) + ' W'],
      ['Reactive power', power.reactive.toFixed(2) + ' var'],
      ['Apparent power', power.apparent.toFixed(2) + ' VA'],
      ['Power factor', power.factor.toFixed(3)],
    ]} />}
    <p className="lab-caption">Single-phase sinusoids in steady state. Each waveform and vector has unit peak or length.
      {showPower && ' The power values use the selected RMS amplitudes.'}</p>
  </div>;
}

export function FrequencyLab({ initialMode = 'rc', initialRatio = 1 }) {
  const [mode, setMode] = useState(initialMode);
  const [ratio, setRatio] = useState(initialRatio);
  const [resistance, setResistance] = useState(5);
  const rcResistance = 400;
  const referenceFrequency = mode === 'rc'
    ? 1 / (2 * Math.PI * rcResistance * capacitance)
    : 1 / (2 * Math.PI * Math.sqrt(inductance * capacitance));
  const response = frequencyRatio => mode === 'rc'
    ? rcLowPass(frequencyRatio * referenceFrequency, rcResistance, capacitance)
    : seriesRlcFilter(frequencyRatio * referenceFrequency, resistance, inductance, capacitance);
  const result = response(ratio);
  const selectMode = event => {
    setMode(event.target.value);
    setRatio(1);
  };
  const maximum = mode === 'rc' ? 20 : 5;
  return <div className="extra-lab">
    <label className="lab-control">
      <span>Filter output</span>
      <select value={mode} onChange={selectMode}>
        <option value="rc">RC capacitor voltage</option>
        <option value="rlc">Series RLC resistor voltage</option>
      </select>
    </label>
    <Slider name="Frequency ratio" value={ratio} min={0.1} max={maximum} step={0.1} format={value => value.toFixed(1) + ' × reference'} onChange={setRatio} />
    {mode === 'rlc' && <Slider name="Series resistance" value={resistance} min={5} max={40} format={value => value + ' Ω'} onChange={setResistance} />}
    <Axes responsive label="Filter voltage gain in decibels against frequency relative to cutoff or resonance"
      xLabel="Frequency / reference frequency" yLabel="Voltage gain (dB)"
      xTicks={mode === 'rc' ? [0, 1, 5, 10, 15, 20] : [0, 1, 2, 3, 4, 5]}
      compactXTicks={mode === 'rc' ? [0, 1, 5, 10, 20] : [0, 1, 3, 5]}
      yTicks={[-50, -40, -30, -20, -10, 0]} xDomain={[0, maximum]} yDomain={[frequencyPlotFloor, 2]}>
      {(x, y) => <>
        <path d={sampledPath(x, y, maximum, value => plottedDecibels(response(value).magnitude))} fill="none" stroke={color.lime} strokeWidth="3" />
        <circle cx={x(ratio)} cy={y(plottedDecibels(result.magnitude))} r="5" fill={color.teal} />
      </>}
    </Axes>
    <Metrics items={[
      [mode === 'rc' ? 'Corner' : 'Resonance', referenceFrequency.toFixed(2) + ' Hz'],
      ['Selected frequency', (ratio * referenceFrequency).toFixed(2) + ' Hz'],
      ['Magnitude', decibels(result.magnitude).toFixed(2) + ' dB'],
      ['Phase', result.phaseDegrees.toFixed(1) + '°'],
      ['Input impedance magnitude', result.impedanceMagnitude.toFixed(1) + ' Ω'],
    ]} />
    <p className="lab-caption">Ideal source, unloaded voltage output and ideal components. RC uses 400 Ω and 100 µF. Series RLC uses 10 mH and 100 µF with the selected resistance. Values below −50 dB appear at the plot floor.</p>
  </div>;
}
