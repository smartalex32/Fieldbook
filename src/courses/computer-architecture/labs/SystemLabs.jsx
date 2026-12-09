import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { count, DataDisclosure, DataTable, decimal, percent, Select, Stepper, Toggle } from './LabControls.jsx';
import { applyLayout, run, scenarios } from './coherence.js';
import {
  amdahl, amdahlLimit, breakEvenWork, fastestWithin, junctionTemperature, offload,
  operatingPoints, powerParameters, sustainablePower, taskEnergy,
} from './performance.js';

const stateNames = { M: 'Modified', E: 'Exclusive', S: 'Shared', I: 'Invalid' };

export function CoherenceLab({ initialScenario = 'pingpong', initialLayout = 'same' }) {
  const [scenario, setScenario] = useState(initialScenario);
  const [layout, setLayout] = useState(initialLayout);
  const [step, setStep] = useState(1);
  const result = run(applyLayout(scenarios[scenario].ops, layout));
  const current = result.steps[step - 1];
  const cores = Array.from({ length: result.cores }, (_, i) => 'Core ' + i);
  return <div className="extra-lab arch-lab">
    <div className="arch-controls">
      <Select label="Scenario" value={scenario} options={scenarios} onChange={value => { setScenario(value); setStep(1); }} />
      {scenario === 'pingpong' && <Select label="Layout" value={layout} onChange={setLayout}
        options={{ same: 'Same cache line', padded: 'Separate lines (padded)' }} />}
    </div>
    <Stepper name="Inspect coherence event" unit="Step" value={step} max={result.steps.length} onChange={setStep} />
    <div aria-live="polite"><Metrics items={[
      ['Bus transactions in trace', result.totals.busTransactions], ['Invalidations in trace', result.totals.invalidations],
      ['Dirty write-backs in trace', result.totals.writebacks], ['Selected bus operation', current.bus === 'none' ? 'None' : current.bus],
    ]} /></div>
    <p>Core {current.core} attempts a {current.kind} of line {current.line}. {current.note}</p>
    <DataTable label="Cache-line states after this operation" headers={['Line', ...cores]}
      rows={current.states.map((line, index) => [index, ...line.map(state => stateNames[state])])} />
    <DataDisclosure summary="Inspect coherence transactions and states">
      <DataTable label="Complete coherence trace" headers={['Step', 'Core', 'Operation', 'Line', 'Bus transaction', 'MESI after this step']}
        rows={result.steps.map(item => [item.step, item.core, item.kind, item.line, item.bus,
          item.states.map((line, index) => `Line ${index}: ${line.join(' / ')}`).join('; ')])} />
    </DataDisclosure>
  </div>;
}

function Comparison({ items, unit }) {
  const max = Math.max(...items.map(([, value]) => value), 1e-9);
  return <div className="arch-bars">
    {items.map(([label, value]) => <div key={label}>
      <span>{label} · {decimal(value)} {unit}</span>
      <meter min={0} max={max} value={value} aria-label={label + ' (' + unit + ')'} />
    </div>)}
  </div>;
}

const workCycles = 4e9;

function PowerMode() {
  const [point, setPoint] = useState(2);
  const [staticWatts, setStaticWatts] = useState(2);
  const results = operatingPoints.map(operatingPoint => ({
    ...operatingPoint, ...taskEnergy(workCycles, operatingPoint, { ...powerParameters, staticWatts }),
  }));
  const selected = results[point - 1];
  const best = results.reduce((lowest, row) => row.energy < lowest.energy ? row : lowest);
  return <>
    <div className="arch-controls">
      <Slider name="Operating point" min={1} max={4} value={point} onChange={setPoint}
        format={n => `${operatingPoints[n - 1].ghz} GHz at ${operatingPoints[n - 1].volts} V`} />
      <Slider name="Static power" min={0} max={8} value={staticWatts} onChange={setStaticWatts} format={count('W')} />
    </div>
    <Metrics items={[
      ['Dynamic power', decimal(selected.dynamic) + ' W'], ['Total power', decimal(selected.power) + ' W'],
      ['Task time', decimal(selected.seconds) + ' s'], ['Task energy', decimal(selected.energy) + ' J'], ['Least-energy point', best.ghz + ' GHz'],
    ]} />
    <Comparison items={results.map(row => [row.ghz + ' GHz' + (row === selected ? ' · selected' : ''), row.energy])} unit="J" />
    <DataDisclosure summary="Inspect energy at all operating points">
      <DataTable label="Operating points for a four-billion-cycle task" headers={['Frequency (GHz)', 'Voltage (V)', 'Time (s)', 'Dynamic (W)', 'Total (W)', 'Energy (J)']}
        rows={results.map(row => [row.ghz, row.volts, decimal(row.seconds), decimal(row.dynamic), decimal(row.power), decimal(row.energy)])} />
    </DataDisclosure>
  </>;
}

const limitC = 85;

function ThermalMode() {
  const [resistance, setResistance] = useState(5);
  const [ambient, setAmbient] = useState(25);
  const cap = sustainablePower(ambient, limitC, resistance);
  const fastest = fastestWithin(cap);
  const results = operatingPoints.map(point => {
    const { power } = taskEnergy(workCycles, point);
    return { ...point, power, temperature: junctionTemperature(ambient, power, resistance) };
  });
  return <>
    <div className="arch-controls">
      <Slider name="Thermal resistance" min={1} max={10} step={0.5} value={resistance} onChange={setResistance} format={count('K/W')} />
      <Slider name="Ambient temperature" min={10} max={85} step={5} value={ambient} onChange={setAmbient} format={count('°C')} />
    </div>
    <Metrics items={[
      ['Temperature limit', limitC + ' °C'], ['Sustainable power', decimal(cap) + ' W'],
      ['Fastest sustainable point', fastest ? fastest.ghz + ' GHz' : 'No operating point fits'],
    ]} />
    <Comparison items={results.map(row => [row.ghz + ' GHz · ' + (row.temperature <= limitC ? 'fits' : 'above limit'), row.temperature])} unit="°C" />
    <DataDisclosure summary="Inspect power and temperature at each point">
      <DataTable label="Steady-state thermal comparison" headers={['Frequency (GHz)', 'Power (W)', 'Junction temperature (°C)', 'Limit']}
        rows={results.map(row => [row.ghz, decimal(row.power), decimal(row.temperature), row.temperature <= limitC ? 'Fits' : 'Above limit'])} />
    </DataDisclosure>
  </>;
}

const partSpeed = index => 10 ** (index / 4);

function AmdahlMode() {
  const [fraction, setFraction] = useState(90);
  const [index, setIndex] = useState(4);
  const p = fraction / 100;
  const speed = partSpeed(index);
  const actual = amdahl(p, speed);
  const limit = amdahlLimit(p);
  return <>
    <div className="arch-controls">
      <Slider name="Improvable fraction" min={0} max={100} value={fraction} onChange={setFraction} format={value => value + '%'} />
      <Slider name="Speedup of that part" min={0} max={12} value={index} onChange={setIndex} format={value => decimal(partSpeed(value)) + '×'} />
    </div>
    <Metrics items={[
      ['Overall speedup', decimal(actual) + '×'], ['Remaining serial time', percent(1 - p)],
      ['Upper limit', Number.isFinite(limit) ? decimal(limit) + '×' : 'Unbounded in this model'],
    ]} />
    <Comparison items={[[ 'Original task', 100], ['Task after improvement', 100 / actual]]} unit="% of original time" />
    <DataDisclosure summary="Inspect time spent in each part">
      <DataTable label="Time as percent of the original task" headers={['Part', 'Original (%)', 'After improvement (%)']}
        rows={ [['Serial', decimal(100 * (1 - p)), decimal(100 * (1 - p))], ['Improvable', fraction, decimal(fraction / speed, 3)]] } />
    </DataDisclosure>
  </>;
}

function OffloadMode() {
  const [work, setWork] = useState(4);
  const [data, setData] = useState(2);
  const [unified, setUnified] = useState(false);
  const parameters = {
    work: work * 1e9, bytes: data * 1e9, hostRate: 50e9, acceleratorRate: 2000e9,
    linkBytesPerSecond: 16e9, accessBytesPerSecond: (unified ? 100 : 500) * 1e9,
    launchSeconds: 20e-6, unified,
  };
  const result = offload(parameters);
  const threshold = breakEvenWork({ ...parameters, bytesPerOperation: data / work });
  return <>
    <div className="arch-controls">
      <Slider name="Kernel work" min={0.5} max={12} step={0.5} value={work} onChange={setWork} format={count('GFLOP')} />
      <Slider name="Data moved" min={0.2} max={4} step={0.2} value={data} onChange={setData} format={count('GB')} />
      <Toggle label="Unified memory" checked={unified} onChange={setUnified} />
    </div>
    <Metrics items={[
      ['Host time', decimal(1000 * result.host) + ' ms'], ['Accelerator time', decimal(1000 * result.accelerator) + ' ms'],
      ['Accelerator speedup', decimal(result.speedup) + '×'], ['Faster device', result.host === result.accelerator ? 'Tie' : result.worthwhile ? 'Accelerator' : 'Host'],
      ['Break-even at current bytes per operation', Number.isFinite(threshold) ? decimal(threshold / 1e9, 4) + ' GFLOP' : 'No break-even'],
    ]} />
    <Comparison items={[[ 'Host', 1000 * result.host], ['Accelerator', 1000 * result.accelerator]]} unit="ms" />
    <DataDisclosure summary="Inspect offload time and bandwidth assumptions">
      <DataTable label="Offload cost components" headers={['Component', 'Duration (ms)']} rows={[
        ['Launch', decimal(1000 * parameters.launchSeconds)], ['Link copy at 16 GB/s', decimal(1000 * result.copy)],
        ['Compute at 2000 GFLOP/s', decimal(1000 * result.compute)],
        [`Data access at ${parameters.accessBytesPerSecond / 1e9} GB/s`, decimal(1000 * result.access)],
      ]} />
    </DataDisclosure>
  </>;
}

const modes = { power: PowerMode, thermal: ThermalMode, amdahl: AmdahlMode, offload: OffloadMode };

export function PerformanceLab({ initialMode = 'power' }) {
  const [mode, setMode] = useState(initialMode);
  const Mode = modes[mode];
  return <div className="extra-lab arch-lab">
    <Select label="Comparison mode" value={mode} onChange={setMode} options={{ power: 'Power', thermal: 'Thermal', amdahl: 'Amdahl', offload: 'Offload' }} />
    <Mode />
  </div>;
}
