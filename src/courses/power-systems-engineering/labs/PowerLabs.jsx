import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { compensatedPower, feeder, feederLoading, frequencyStep, microgridCase, station, threePhaseCase, waveformCase } from './steady-state.js';
import { residualTolerancePu, twoBusFlow, voltageRoots } from './power-flow.js';
import './power-labs.css';

function trace(projectX, projectY, start, end, sample) {
  return Array.from({ length: 101 }, (_, index) => {
    const input = start + (end - start) * index / 100;
    return (index === 0 ? 'M' : 'L') + projectX(input) + ' ' + projectY(sample(input));
  }).join(' ');
}

export function WaveformsLab() {
  const [frequency, setFrequency] = useState(60);
  const [lag, setLag] = useState(30);
  const wave = waveformCase(frequency, lag);
  const currentX = Math.cos(wave.lagRadians);
  const currentY = -Math.sin(wave.lagRadians);

  return <div className="extra-lab power-system-lab">
    <Slider name="Frequency" value={frequency} min={40} max={70} format={value => value + ' Hz'} onChange={setFrequency} />
    <Slider name="Current lag" value={lag} min={-75} max={75} step={5} format={value => value + '°'} onChange={setLag} />
    <Legend items={[[ 'Voltage (solid)', color.lime ], [ 'Current (dashed)', color.teal ]]} />
    <Axes responsive label="Voltage and current waveforms normalised by their individual peaks"
      xLabel="Time (ms)" yLabel="Fraction of peak" xTicks={[0, 5, 10, 15, 20, 25]} yTicks={[-1, 0, 1]} xDomain={[0, 25]} yDomain={[-1.1, 1.1]}>
      {(x, y) => <>
        <path d={trace(x, y, 0, 25, time => wave.sample(time).volts / wave.peakVolts)} stroke={color.lime} strokeWidth="3" fill="none" />
        <path d={trace(x, y, 0, 25, time => wave.sample(time).amps / wave.peakAmps)} stroke={color.teal} strokeWidth="3" strokeDasharray="6 4" fill="none" />
      </>}
    </Axes>
    <Axes square label="RMS phasors, each with its own magnitude base"
      xLabel="Real" yLabel="Imaginary" xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xDomain={[-1.15, 1.15]} yDomain={[-1.15, 1.15]}>
      {(x, y) => <>
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(0)} stroke={color.lime} strokeWidth="4" />
        <line x1={x(0)} y1={y(0)} x2={x(currentX)} y2={y(currentY)} stroke={color.teal} strokeWidth="3" strokeDasharray="6 4" />
        <circle cx={x(1)} cy={y(0)} r="5" fill={color.lime} />
        <circle cx={x(currentX)} cy={y(currentY)} r="3" fill={color.teal} />
      </>}
    </Axes>
    <Metrics items={[
      ['Period', wave.periodMs.toFixed(3) + ' ms'],
      ['Time lag', wave.lagMs.toFixed(3) + ' ms'],
      ['Voltage peak', wave.peakVolts.toFixed(2) + ' V'],
      ['Current peak', wave.peakAmps.toFixed(2) + ' A'],
      ['Current phasor angle', -lag + '°'],
    ]} />
    <p className="lab-caption">Sinusoids at one frequency with 120 V and 10 A RMS. Negative lag indicates current leads voltage. The angle view normalises each RMS magnitude to one.</p>
  </div>;
}

const phaseStyles = [
  { tone: color.lime, dash: undefined, label: 'A (solid)' },
  { tone: color.teal, dash: '7 4', label: 'B (long dash)' },
  { tone: color.amber, dash: '2 4', label: 'C (short dash)' },
];

export function ThreePhaseLab() {
  const [phaseCAmps, setPhaseCAmps] = useState(10);
  const study = threePhaseCase(phaseCAmps);
  return <div className="extra-lab power-system-lab">
    <Slider name="Phase C current" value={phaseCAmps} min={0} max={15}
      format={value => value + ' A RMS'} onChange={setPhaseCAmps} />
    <Legend items={phaseStyles.map(({ label, tone }) => [label, tone])} />
    <Axes responsive label="Phase A, B and C instantaneous currents with 120 degree phase separation"
      xLabel="Time (ms)" yLabel="Current (A)" xTicks={[0, 4, 8, 12, 16]} yTicks={[-20, -10, 0, 10, 20]}
      xDomain={[0, study.periodMs]} yDomain={[-23, 23]}>
      {(x, y) => study.phases.map((phase, index) => (
        <path key={phase.name} d={trace(x, y, 0, study.periodMs, time => study.sampleAmps(phase, time))}
          fill="none" stroke={phaseStyles[index].tone} strokeDasharray={phaseStyles[index].dash} strokeWidth="3" />
      ))}
    </Axes>
    <Axes square label="Three RMS current phasors at zero, minus 120 and plus 120 degrees"
      xLabel="Real (A RMS)" yLabel="Imaginary (A RMS)"
      xTicks={[-15, -10, -5, 0, 5, 10, 15]} yTicks={[-15, -10, -5, 0, 5, 10, 15]}
      xDomain={[-16, 16]} yDomain={[-16, 16]}>
      {(x, y) => study.phases.map((phase, index) => (
        <line key={phase.name} x1={x(0)} y1={y(0)} x2={x(phase.realAmps)} y2={y(phase.imaginaryAmps)}
          stroke={phaseStyles[index].tone} strokeDasharray={phaseStyles[index].dash} strokeWidth="4" />
      ))}
    </Axes>
    <Metrics items={[
      ['Neutral current', study.neutralAmps.toFixed(2) + ' A RMS'],
      ['Total active power', study.totalKw.toFixed(2) + ' kW'],
      ['Line-to-line voltage', study.lineVolts.toFixed(2) + ' V RMS'],
    ]} />
    <p className="lab-caption">Four-wire wye at 60 Hz. The source holds each phase at 120 V RMS and all loads have unity power factor. Phases A and B each draw 10 A RMS. The neutral carries the phasor sum of the three line currents back to the source. A floating neutral requires a different voltage model.</p>
  </div>;
}

export function PowerTriangleLab() {
  const [active, setActive] = useState(80);
  const [inductive, setInductive] = useState(60);
  const [compensation, setCompensation] = useState(30);
  const power = compensatedPower(active, inductive, compensation);
  return <div className="extra-lab power-system-lab">
    <Slider name="Active demand" value={active} min={0} max={120} step={5} format={value => value + ' kW'} onChange={setActive} />
    <Slider name="Inductive demand" value={inductive} min={0} max={100} step={5} format={value => value + ' kvar'} onChange={setInductive} />
    <Slider name="Compensation" value={compensation} min={0} max={100} step={5} format={value => value + ' kvar'} onChange={setCompensation} />
    <Legend items={[[ 'Apparent power vector', color.lime ], [ 'Net reactive component (dashed)', color.teal ]]} />
    <Axes square label="Complex power triangle with positive and negative reactive demand"
      xLabel="Active power (kW)" yLabel="Reactive power (kvar)"
      xTicks={[0, 50, 100, 150, 200]} yTicks={[-100, -50, 0, 50, 100]} xDomain={[-5, 205]} yDomain={[-105, 105]}>
      {(x, y) => <>
        <line x1={x(0)} y1={y(0)} x2={x(200)} y2={y(0)} stroke={color.muted} />
        <line x1={x(active)} y1={y(0)} x2={x(active)} y2={y(power.netKvar)} stroke={color.teal} strokeWidth="3" strokeDasharray="6 4" />
        <line x1={x(0)} y1={y(0)} x2={x(active)} y2={y(power.netKvar)} stroke={color.lime} strokeWidth="3" />
        <circle cx={x(active)} cy={y(power.netKvar)} r="5" fill={color.lime} />
      </>}
    </Axes>
    <Metrics items={[
      ['Net reactive demand', power.netKvar + ' kvar'],
      ['Apparent demand', power.apparentKva.toFixed(2) + ' kVA'],
      ['Power factor', power.powerFactor === null ? 'Undefined at zero power' : power.powerFactor.toFixed(3) + ' ' + power.character],
    ]} />
    <p className="lab-caption">Aggregate sinusoidal power at fixed voltage. Compensation is specified directly in kvar. A physical capacitor’s output varies with voltage.</p>
  </div>;
}

export function LoadingLab() {
  const [voltage, setVoltage] = useState(10);
  const [active, setActive] = useState(0.9);
  const result = feederLoading(voltage, active);
  return <div className="extra-lab">
    <Slider name="Line voltage" value={voltage} min={5} max={25} format={value => value + ' kV RMS'} onChange={setVoltage} />
    <Slider name="Delivered active power" value={active} min={0} max={1.5} step={0.05} format={value => value.toFixed(2) + ' MW'} onChange={setActive} />
    <Axes responsive label="Copper loss versus line-to-line voltage for the selected power"
      xLabel="Line voltage (kV RMS)" yLabel="Copper loss (kW)"
      xTicks={[5, 10, 15, 20, 25]} yTicks={[0, 10, 20, 30, 40]} xDomain={[5, 25]} yDomain={[0, 40]}>
      {(x, y) => <>
        <path d={trace(x, y, 5, 25, kv => feederLoading(kv, active).lossKw)} fill="none" stroke={color.lime} strokeWidth="3" />
        <circle cx={x(voltage)} cy={y(result.lossKw)} r="5" fill={color.teal} stroke={color.muted} />
      </>}
    </Axes>
    <Metrics items={[
      ['Line current', result.lineCurrentA.toFixed(2) + ' A RMS'],
      ['Copper loss', result.lossKw.toFixed(2) + ' kW'],
      ['Estimated line drop', result.dropVolts.toFixed(1) + ' V'],
      ['Apparent demand', result.apparentMva.toFixed(2) + ' MVA'],
      ['Apparent rating used', result.ratingPercent.toFixed(1) + '%'],
    ]} />
    <p className="lab-caption">Balanced series-only line with {feeder.resistanceOhms} Ω resistance and {feeder.reactanceOhms} Ω reactance per phase. Load power factor holds at {feeder.powerFactor} lagging. The nominal transformer rating is {feeder.ratingMva} MVA. This model omits charging, winding temperatures and voltage controllers.</p>
  </div>;
}

function iterationSummary(result) {
  if (!result) return 'Skipped: no real AC equilibrium';
  const iterations = result.iterations + (result.iterations === 1 ? ' step' : ' steps');
  if (!result.converged) return 'Tolerance unmet after ' + iterations;
  return result.voltagePu.toFixed(4) + ' p.u. · ' + iterations;
}

export function FlowLab({ initialReactance = 0.5 }) {
  const [percent, setPercent] = useState(100);
  const [reactance, setReactance] = useState(initialReactance);
  const result = twoBusFlow(percent / 100, reactance);
  const maxPercent = 200;
  const curveEnd = Math.min(maxPercent, result.foldMultiplier * 100);
  const roots = result.roots;

  return <div className="extra-lab">
    <Slider name="Load multiplier" value={percent} min={0} max={160} step={5} format={value => value + '%'} onChange={setPercent} />
    <Slider name="Branch reactance" value={reactance} min={0.3} max={0.65} step={0.05} format={value => value.toFixed(2) + ' p.u.'} onChange={setReactance} />
    <Legend items={[[ 'Upper branch', color.lime ], [ 'Lower branch (dashed)', color.teal ], [ 'Study floor at 0.90 p.u.', color.amber ]]} />
    <Axes responsive label="Analytic receiving-voltage roots versus load and an illustrative voltage floor"
      xLabel="Load multiplier (%)" yLabel="Voltage (p.u.)" xTicks={[0, 50, 100, 150, 200]}
      yTicks={[0, 0.3, 0.6, 0.9]} xDomain={[0, maxPercent]} yDomain={[0, 1.05]}>
      {(x, y, top, bottom) => <>
        <line x1={x(0)} y1={y(0.9)} x2={x(maxPercent)} y2={y(0.9)} stroke={color.amber} strokeDasharray="2 4" />
        <path d={trace(x, y, 0, curveEnd, value => voltageRoots(value / 100, reactance).highPu)} fill="none" stroke={color.lime} strokeWidth="3" />
        <path d={trace(x, y, 0, curveEnd, value => voltageRoots(value / 100, reactance).lowPu)} fill="none" stroke={color.teal} strokeWidth="3" strokeDasharray="6 4" />
        <line x1={x(percent)} x2={x(percent)} y1={top} y2={bottom} stroke={color.muted} strokeDasharray="4 4" />
        {roots && <circle cx={x(percent)} cy={y(roots.highPu)} r="5" fill={color.lime} stroke={color.muted} />}
      </>}
    </Axes>
    <Metrics items={[
      ['Demand (P + jQ)', result.activePu.toFixed(2) + ' + j' + result.reactivePu.toFixed(2) + ' p.u.'],
      ['Analytic upper voltage', roots ? roots.highPu.toFixed(4) + ' p.u.' : 'No real AC equilibrium'],
      ['AC upper-branch angle', roots ? roots.highAngleDegrees.toFixed(2) + '°' : 'Unavailable'],
      ['DC angle estimate', result.dcAngleDegrees.toFixed(2) + '°'],
      ['Fold load multiplier', (100 * result.foldMultiplier).toFixed(1) + '%'],
      ['Gauss–Seidel, flat start', iterationSummary(result.gaussSeidel)],
      ['Newton, flat start', iterationSummary(result.newton)],
      ['Gauss–Seidel mismatch', result.gaussSeidel?.residualPu?.toExponential(2) ?? 'Unavailable'],
      ['Newton mismatch', result.newton?.residualPu?.toExponential(2) ?? 'Unavailable'],
    ]} />
    <p className="lab-caption">Steady lossless series branch, a unit reference voltage and constant-PQ demand. Iterative results use a maximum absolute P or Q mismatch tolerance of {residualTolerancePu.toExponential()} p.u. The unloaded zero-voltage root is a limiting algebraic point where constant-power current is undefined. The voltage floor is a fictional study criterion.</p>
  </div>;
}

export function FrequencyLab() {
  const [stepMw, setStepMw] = useState(10);
  const [inertia, setInertia] = useState(5);
  const [gain, setGain] = useState(20);
  const response = frequencyStep(stepMw, inertia, gain);
  const floorHz = Math.min(59, Math.floor(response.equilibriumHz));
  const timeMax = 12;
  return <div className="extra-lab">
    <Slider name="Demand step" value={stepMw} min={0} max={20} format={value => value + ' MW'} onChange={setStepMw} />
    <Slider name="Equivalent inertia" value={inertia} min={2} max={10} format={value => value + ' s'} onChange={setInertia} />
    <Slider name="Primary gain" value={gain} min={0} max={50} step={5} format={value => value + ' MW/Hz'} onChange={setGain} />
    <Legend items={[[ 'Frequency', color.lime ], [ 'Primary equilibrium (dashed)', color.teal ]]} />
    <Axes responsive label="Frequency after a demand step with instantaneous droop"
      xLabel="Time (s)" yLabel="Frequency (Hz)" xTicks={[0, 3, 6, 9, 12]} yTicks={[floorHz, (floorHz + 60) / 2, 60]}
      xDomain={[0, timeMax]} yDomain={[floorHz - 0.1, 60.1]}>
      {(x, y) => <>
        <line x1={x(0)} y1={y(response.equilibriumHz)} x2={x(timeMax)} y2={y(response.equilibriumHz)} stroke={color.teal} strokeDasharray="6 4" />
        <path d={trace(x, y, 0, timeMax, response.hzAt)} fill="none" stroke={color.lime} strokeWidth="3" />
      </>}
    </Axes>
    <Metrics items={[
      ['Initial rate of change', response.initialRateHzPerSecond.toFixed(2) + ' Hz/s'],
      ['Primary equilibrium', response.equilibriumHz.toFixed(2) + ' Hz'],
      ['Time constant', response.timeConstantSeconds.toFixed(3) + ' s'],
    ]} />
    <p className="lab-caption">Coherent 100 MVA, 60 Hz system with 5 MW/Hz demand damping and instantaneous, unsaturated droop. The curve has no governor lag, secondary restoration or separate local frequencies.</p>
  </div>;
}

function MicrogridDiagram({ connected, localReference }) {
  const connection = connected ? 'utility switch closed' : 'utility switch open';
  const reference = localReference ? 'local reference available' : 'local reference unavailable';
  return <svg className="power-one-line" viewBox="0 0 288 155" role="img"
    aria-label={`Station one-line with ${connection} and ${reference}.`}>
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M27 52h42m32 0h47m-64 67h64m0-86v101m0-53h68" />
      <path d={connected ? 'M69 52h32' : 'M69 52l26-15'} />
      <circle cx="69" cy="52" r="2.5" fill="var(--plot)" />
      <circle cx="101" cy="52" r="2.5" fill="var(--plot)" />
      <circle cx="21" cy="52" r="6" />
      <rect x="216" y="69" width="32" height="24" rx="3" />
      <path d="M148 104h66" strokeDasharray={localReference ? undefined : '4 5'} />
      <circle cx="221" cy="104" r="7" strokeDasharray={localReference ? undefined : '2 3'} />
    </g>
    <g fill="currentColor" fontSize="13">
      <text x="10" y="25">Utility</text>
      <text x="68" y="73">{connected ? 'Closed' : 'Open'}</text>
      <text x="131" y="25">Bus</text>
      <text x="207" y="61">Load</text>
      <text x="11" y="123">Inverter</text>
      <text x="184" y="135">Local reference</text>
    </g>
  </svg>;
}

export function MicrogridLab() {
  const [connected, setConnected] = useState(true);
  const [localReference, setLocalReference] = useState(true);
  const [loadKw, setLoadKw] = useState(80);
  const [inverterKw, setInverterKw] = useState(36);
  const result = microgridCase({ connected, localReference, loadKw, inverterKw });

  return <div className="extra-lab">
    <label className="lab-toggle">
      <input type="checkbox" checked={connected} onChange={event => setConnected(event.target.checked)} />
      Utility connection closed
    </label>
    <label className="lab-toggle">
      <input type="checkbox" checked={localReference} onChange={event => setLocalReference(event.target.checked)} />
      Local voltage reference available
    </label>
    <MicrogridDiagram connected={connected} localReference={localReference} />
    <Slider name="Active load" value={loadKw} min={20} max={150} format={value => value + ' kW'} onChange={setLoadKw} />
    <Slider name="Inverter output" value={inverterKw} min={0} max={station.inverterKva} format={value => value + ' kW'} onChange={setInverterKw} />
    <Metrics items={[
      ['Study mode', connected ? 'Grid connected' : 'Islanded'],
      ['Utility active import', result.importKw + ' kW'],
      ['Utility reactive import', result.importKvar.toFixed(1) + ' kvar'],
      ['Required island active pickup', result.pickupKw + ' kW'],
      ['Modelled island pickup supplied', result.islandDeliveredKw === null ? 'Unavailable' : result.islandDeliveredKw + ' kW'],
      ['Inverter reactive ceiling', result.availableKvar.toFixed(1) + ' kvar'],
      ['Scheduled inverter reactive output', result.inverterKvar.toFixed(1) + ' kvar'],
      ['Remaining inverter reactive margin', result.inverterMarginKvar.toFixed(1) + ' kvar'],
      ['Unserved reactive demand in balance screen', result.unservedKvar.toFixed(1) + ' kvar'],
      ['Steady frequency', result.steadyHz === null ? 'Unavailable' : result.steadyHz.toFixed(2) + (connected ? ' Hz prescribed' : ' Hz predicted')],
      ['Fictional island frequency band', result.frequencyPass === null ? 'Not evaluated' : result.frequencyPass ? 'Pass' : 'Fail'],
    ]} />
    {result.problems.length > 0 && <ul className="lab-caption">{result.problems.map(problem => <li key={problem}>{problem}</li>)}</ul>}
    <p className="lab-caption">Single lossless bus with {station.loadKvar} kvar fixed demand and a {station.inverterKva} kVA inverter. At nominal voltage the inverter is scheduled to supply reactive demand up to its capability circle. Positive utility import supplies the remaining demand. The local reference models up to {station.localPickupLimitKw} kW of positive pickup, {station.localDroopKwPerHz} kW/Hz droop and zero reactive support. When the island balance and reference checks pass, compare primary equilibrium with the fictional {station.islandMinHz}–{station.islandMaxHz} Hz band. Energy endurance, switching transients and secondary restoration require separate studies.</p>
  </div>;
}
