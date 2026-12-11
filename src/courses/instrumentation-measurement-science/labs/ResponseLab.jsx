import React, { useState } from 'react';
import { mechanicalStep, thermalRise } from './models.js';
import { Controls, Curve, ExactValues, Legend, Metrics, ModelNote, Plot, Select, Slider, color, displayUnit, series } from './views.jsx';

const delta = displayUnit('°C', 2);
const windowSeconds = 30;

export default function ResponseLab() {
  const [mode, setMode] = useState('thermal');
  return <div className="extra-lab instrumentation-lab">
    <Controls>
      <Select name="Sensor model" value={mode} onChange={setMode}
        options={[[ 'thermal', 'Thermal probe pulse' ], [ 'mechanical', 'Mechanical transducer step' ]]} />
    </Controls>
    {mode === 'thermal' ? <ThermalResponse /> : <MechanicalResponse />}
  </div>;
}

function ThermalResponse() {
  const [timeConstant, setTimeConstant] = useState(5);
  const [pulseLength, setPulseLength] = useState(2);
  const expected = time => thermalRise(time, timeConstant, pulseLength);
  const times = series(121, index => index * windowSeconds / 120);

  return <>
    <ModelNote>A synthetic 10 °C pulse drives a first-order model with one time constant and no pure delay, overshoot or noise. Time constants measured in other installations may differ.</ModelNote>
    <Controls>
      <Slider name="Time constant" value={timeConstant} min={1} max={10} format={displayUnit('s')} onChange={setTimeConstant} />
      <Slider name="Warm pulse duration" value={pulseLength} min={1} max={20} format={displayUnit('s')} onChange={setPulseLength} />
    </Controls>
    <Metrics items={[
      ['Predicted peak rise', delta(expected(pulseLength))],
      ['Peak lost from input', delta(10 - expected(pulseLength))],
      ['Sustained step at one time constant', delta(thermalRise(timeConstant, timeConstant))],
    ]} />
    <Plot label="Temperature rise versus time. Solid input pulse, dashed first-order response and a dot marking its predicted peak."
      xLabel="Time (s)" yLabel="Rise (°C)" xDomain={[0, windowSeconds]} yDomain={[0, 11]}
      xTicks={[0, 5, 10, 15, 20, 25, 30]} compactXTicks={[0, 10, 20, 30]} yTicks={[0, 2, 4, 6, 8, 10]}>
      {(x, y) => <>
        <Curve points={[[0, 0], [0, 10], [pulseLength, 10], [pulseLength, 0], [windowSeconds, 0]]} x={x} y={y} stroke={color.blue} dash="" />
        <Curve points={times.map(time => [time, expected(time)])} x={x} y={y} />
        <circle cx={x(pulseLength)} cy={y(expected(pulseLength))} r="4" fill={color.lime} />
      </>}
    </Plot>
    <Legend items={[['Solid input pulse', color.blue], ['Dashed prediction and peak dot', color.lime]]} />
    <ExactValues title="Inspect pulse response values" columns={['Point', 'Time (s)', 'Prediction (°C)']}
      rows={[
        ['Start', 0, '0.00'],
        ['Pulse end', pulseLength, expected(pulseLength).toFixed(2)],
        ['Window end', windowSeconds, expected(windowSeconds).toFixed(2)],
      ]} />
  </>;
}

function MechanicalResponse() {
  const [damping, setDamping] = useState(1);
  const [inspectionTime, setInspectionTime] = useState(2);
  const naturalRate = 1;
  const response = time => 100 * mechanicalStep(time, naturalRate, damping);
  const dampingClass = damping < 1 ? 'Underdamped' : damping > 1 ? 'Overdamped' : 'Critically damped';
  const times = series(101, index => index / 10);

  return <>
    <ModelNote>A synthetic pressure step rises from 0% to 100% of its final change. Its unit-gain model has two dynamic states and a fixed undamped natural angular frequency of 1 rad/s. This comparison models damping, with no pure delay or noise.</ModelNote>
    <Controls>
      <Slider name="Damping ratio" value={damping} min={0.1} max={1.5} step={0.1} format={value => value.toFixed(1)} onChange={setDamping} />
      <Slider name="Inspection time" value={inspectionTime} min={0} max={10} format={displayUnit('s')} onChange={setInspectionTime} />
    </Controls>
    <Metrics items={[
      ['Model regime', dampingClass],
      ['Model response at cursor', response(inspectionTime).toFixed(2) + '% of step'],
    ]} />
    <Plot label="Mechanical step response. Solid input, dashed prediction, dotted 98 to 102 percent band and a cursor dot."
      xLabel="Time (s)" yLabel="Step (%)" xDomain={[-0.12, 10.12]} yDomain={[-5, 180]}
      xTicks={[0, 2, 4, 6, 8, 10]} compactXTicks={[0, 5, 10]} yTicks={[0, 50, 100, 150]}>
      {(x, y) => <>
        <rect x={x(0)} y={y(102)} width={x(10) - x(0)} height={y(98) - y(102)} fill={color.amber} fillOpacity="0.16" />
        {[98, 102].map(value => <Curve key={value} points={[[0, value], [10, value]]} x={x} y={y} stroke={color.amber} dash="2 3" />)}
        <Curve points={[[0, 0], [0, 100], [10, 100]]} x={x} y={y} stroke={color.blue} dash="" />
        <Curve points={times.map(time => [time, response(time)])} x={x} y={y} />
        <circle cx={x(inspectionTime)} cy={y(response(inspectionTime))} r="4" fill={color.lime} />
      </>}
    </Plot>
    <Legend items={[['Solid input step', color.blue], ['Dashed prediction and cursor dot', color.lime], ['Dotted 98–102% band', color.amber]]} />
    <ExactValues title="Inspect mechanical response values" columns={['Point', 'Time (s)', 'Input (%)', 'Model (%)']}
      rows={[
        ['Cursor', inspectionTime, '100.00', response(inspectionTime).toFixed(2)],
        ['Window end', 10, '100.00', response(10).toFixed(2)],
      ]} />
  </>;
}
