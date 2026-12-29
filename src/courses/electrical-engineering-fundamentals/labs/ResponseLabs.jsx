import React, { useState } from 'react';
import { StagePair, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { Bench, Label, Playback, Schematic, Select, Trace, sampleCurve, tone, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { Capacitor, Inductor, Joint, Resistor, Source, Switch, Wire } from './circuit.jsx';
import {
  halfPowerEdges, firstOrderStep, rcLowPass, seriesRlcFilter, seriesRlcOvershoot, seriesRlcParameters, seriesRlcStep, sinusoidalPower,
} from './models.js';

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
const compactTimeTicks = {
  rc: [0, 10, 20, 30],
  rl: [0, 4, 8, 12],
  rlc: [0, 10, 20, 30, 40, 50],
};

/* ───────────────────────── RC, RL and RLC step responses ───────────────────────── */

function StepScene({ mode, resistance, fraction, time, finalText }) {
  const top = 70;
  const bottom = 196;
  const closed = time > 0;
  const gauge = { x: 362, top: 70, height: 126, max: 1.5 };
  const level = value => gauge.top + gauge.height * (1 - Math.min(gauge.max, Math.max(0, value)) / gauge.max);
  const output = mode === 'rl' ? 'inductor current' : 'capacitor voltage';
  return <Schematic height={250}
    label={`${mode === 'rc' ? 'RC' : mode === 'rl' ? 'RL' : 'Series RLC'} circuit with a ${resistance} ohm resistor. The switch ${closed ? 'is closed' : 'closes at time zero'}. The ${output} is ${fixed(100 * fraction, 1)} percent of its final value.`}>
    <Label x={12} y={24} anchor="start" size={15}>{mode === 'rc' ? 'RC circuit' : mode === 'rl' ? 'RL circuit' : 'Series RLC circuit'}</Label>
    <Wire points={[[44, 106], [44, top], [70, top]]} />
    <Switch from={[70, top]} to={[118, top]} closed={closed} color={closed ? tone.ink : tone.muted} />
    <Resistor from={[118, top]} to={[186, top]} />
    {mode === 'rlc'
      ? <>
        <Inductor from={[186, top]} to={[262, top]} />
        <Wire points={[[262, top], [296, top], [296, 108]]} />
        <Capacitor from={[296, 108]} to={[296, 158]} color={tone.teal} />
        <Wire points={[[296, 158], [296, bottom], [44, bottom], [44, 160]]} />
      </>
      : <>
        <Wire points={[[186, top], [270, top], [270, 104]]} />
        {mode === 'rc'
          ? <Capacitor from={[270, 104]} to={[270, 162]} color={tone.teal} />
          : <Inductor from={[270, 100]} to={[270, 166]} color={tone.teal} />}
        <Wire points={[[270, mode === 'rc' ? 162 : 166], [270, bottom], [44, bottom], [44, 160]]} />
      </>}
    <Source from={[44, 160]} to={[44, 106]} />
    <Label x={18} y={128} anchor="start" size={14} mono>5</Label>
    <Label x={18} y={146} anchor="start" size={13} weight={500} fill={tone.muted}>V</Label>
    <Label x={94} y={top - 22} size={13.5} weight={500} fill={tone.muted}>t = 0</Label>
    <Label x={152} y={top - 22} size={14.5} mono>{resistance + ' Ω'}</Label>
    {mode === 'rlc' && <Label x={224} y={top - 22} size={14} mono>10 mH</Label>}
    {mode !== 'rl' && <Label x={mode === 'rlc' ? 265 : 240} y={137} anchor="end" size={14} mono fill={tone.teal}>100 µF</Label>}
    {mode === 'rl' && <>
      <Label x={284} y={137} anchor="start" size={14} mono fill={tone.teal}>10 mH</Label>
      {closed && <Arrow x1={256} y1={116} x2={256} y2={150} color={tone.teal} width={1.5 + 3 * Math.min(1, fraction)} head={9} />}
    </>}
    {mode !== 'rl' && <>
      <Label x={mode === 'rlc' ? 284 : 258} y={118} size={14} weight={700} fill={tone.teal}>+</Label>
      <Label x={mode === 'rlc' ? 284 : 258} y={162} size={14} weight={700} fill={tone.teal}>−</Label>
    </>}

    <rect x={gauge.x - 10} y={gauge.top} width="20" height={gauge.height} rx="4" fill="none" stroke={tone.muted} strokeWidth="1.5" />
    <rect x={gauge.x - 6} y={level(fraction)} width="12" height={gauge.top + gauge.height - level(fraction)} rx="2" fill={tone.teal} fillOpacity="0.7" />
    <line x1={gauge.x - 16} x2={gauge.x + 16} y1={level(1)} y2={level(1)} stroke={tone.amber} strokeWidth="2.2" strokeDasharray="5 3" />
    <Label x={gauge.x} y={gauge.top - 10} size={13.5} weight={500} fill={tone.muted}>final</Label>
    <Label x={gauge.x} y={gauge.top + gauge.height + 20} size={14} mono fill={tone.teal}>{fixed(100 * fraction, 0) + '%'}</Label>
    <Label x={200} y={236} size={13.5} weight={500} fill={tone.muted}>{`Gauge: ${output} as a share of ${finalText}`}</Label>
  </Schematic>;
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
  const windowMs = ticks.at(-1);
  const finalState = mode === 'rl' ? (5 / resistance).toFixed(3) + ' A' : '5.00 V';
  const overshoot = seriesRlcOvershoot(parameters);
  const playhead = usePlayhead({ duration: windowMs, rate: windowMs / 4, step: windowMs / 12, startAtEnd: true });
  const now = Math.min(playhead.time, windowMs);
  const current = fraction(now);
  const underdamped = parameters.damping === 'Underdamped';
  const peakMs = underdamped
    ? 1000 * Math.PI / Math.sqrt((parameters.naturalAngularFrequency - parameters.decayRate) * (parameters.naturalAngularFrequency + parameters.decayRate))
    : null;
  const status = mode === 'rlc' ? parameters.damping.toUpperCase() : `τ ${fixed(1000 * timeConstant, 2)} ms`;
  return <Bench
    controls={<>
      <Select name="Circuit topology" value={mode} onChange={setMode}
        choices={[['rc', 'RC capacitor voltage'], ['rl', 'RL inductor current'], ['rlc', 'Series RLC capacitor voltage']]} />
      <Slider name="Series resistance" value={resistance} min={5} max={50} format={value => value + ' Ω'} onChange={setResistance} />
    </>}
    metrics={mode === 'rlc'
      ? [['Final state', finalState], ['Damping', parameters.damping, underdamped ? 'signal' : 'success'], ['Critical resistance', parameters.criticalResistance.toFixed(1) + ' Ω'],
        ['Overshoot above final value', (100 * overshoot).toFixed(1) + '%', overshoot > 0 ? 'signal' : undefined]]
      : [['Final state', finalState], ['Time constant', (1000 * timeConstant).toFixed(2) + ' ms'], ['Fraction at one time constant', '63.2%']]}
    takeaway={mode === 'rlc'
      ? 'Below the critical resistance energy moves between the coil and capacitor, so the voltage overshoots and rings. At or above it the voltage rises without overshoot, more slowly as resistance grows.'
      : mode === 'rc'
        ? 'A capacitor charges quickly at first and then ever more slowly. More resistance limits the charging current, so the time constant RC grows and the curve stretches out.'
        : 'An inductor resists sudden changes in current. More resistance shortens the time constant L/R and also lowers the final current.'}
    notes="Ideal 5 V step with zero initial stored energy, L = 10 mH and C = 100 µF where present. The time axis changes with the circuit type. The chart uses a fraction of each final state. Compare the final-state readout for the actual value. Playback replays the switch closing at t = 0.">
    <StagePair>
      <PlotStage formula={mode === 'rc' ? 'τ = RC' : mode === 'rl' ? 'τ = L / R' : 'R_crit = 2√(L/C)'} status={status}
        tone={mode === 'rlc' && underdamped ? 'signal' : 'primary'}>
        <StepScene mode={mode} resistance={resistance} fraction={current} time={now} finalText={finalState} />
        <Playback playhead={playhead} readout={`t ${fixed(now, 2)} ms · ${fixed(100 * current, 1)}% of final`} />
      </PlotStage>
      <PlotStage formula={mode === 'rlc' ? 'L C v″ + R C v′ + v = V' : 'x(t) = x_f (1 − e^(−t/τ))'}
        status={mode === 'rlc' ? `OVERSHOOT ${fixed(100 * overshoot, 1)}%` : '63.2% AT ONE τ'}
        tone={mode === 'rlc' && overshoot > 0 ? 'signal' : 'primary'}
        captionLeft={`Final ${finalState}`} captionRight="Cursor: playback time">
        <Trace label="Step response as a fraction of the final state against time"
          xLabel="Time (ms)" yLabel="Fraction of final value" xRange={[0, windowMs]} yRange={[0, 2]}
          xTicks={ticks} compactXTicks={compactTimeTicks[mode]} yTicks={[0, 0.5, 1, 1.5, 2]}
          lines={[{ name: mode === 'rl' ? 'Inductor current' : 'Capacitor voltage', data: sampleCurve(0, windowMs, fraction, 250), tone: tone.teal }]}
          limits={[{ name: 'Final value', value: 1, tone: tone.amber }]}
          cursor={now}
          markers={[
            { at: [now, current], tone: tone.ink, r: 5 },
            ...(mode !== 'rlc' ? [{ at: [1000 * timeConstant, 1 - Math.exp(-1)], tone: tone.blue, name: 'One time constant' }] : []),
            ...(mode === 'rlc' && peakMs && peakMs <= windowMs ? [{ at: [peakMs, 1 + overshoot], tone: tone.rose, name: 'First peak' }] : []),
          ]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}

/* ───────────────────────── Phase, waveforms and AC power ───────────────────────── */

function PhasorScene({ lagDegrees, turn }) {
  const cx = 150;
  const cy = 142;
  const r = 104;
  const lag = lagDegrees * Math.PI / 180;
  const theta = 2 * Math.PI * turn;
  const tipV = [cx + r * Math.cos(theta), cy - r * Math.sin(theta)];
  const tipI = [cx + r * Math.cos(theta - lag), cy - r * Math.sin(theta - lag)];
  const arc = Math.abs(lag) > 0.02 && (() => {
    const radius = 40;
    const a1 = theta;
    const a2 = theta - lag;
    const p1 = [cx + radius * Math.cos(a1), cy - radius * Math.sin(a1)];
    const p2 = [cx + radius * Math.cos(a2), cy - radius * Math.sin(a2)];
    const mid = (a1 + a2) / 2;
    return { d: `M${p1[0]} ${p1[1]}A${radius} ${radius} 0 0 ${lag > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`, label: [cx + 58 * Math.cos(mid), cy - 58 * Math.sin(mid) + 5] };
  })();
  return <Schematic height={290}
    label={`Rotating voltage and current phasors. Current ${lagDegrees >= 0 ? 'lags' : 'leads'} voltage by ${Math.abs(lagDegrees)} degrees. Their shadows on the horizontal axis are the instantaneous values in the waveform chart.`}>
    <Label x={12} y={24} anchor="start" size={15}>Rotating phasors</Label>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={tone.grid} strokeWidth="1.2" />
    <line x1={cx - r - 14} x2={cx + r + 14} y1={cy} y2={cy} stroke={tone.axis} strokeWidth="1.4" />
    <line x1={cx} x2={cx} y1={cy - r - 14} y2={cy + r + 14} stroke={tone.axis} strokeWidth="1.4" />
    <Label x={cx + r + 16} y={cy + 20} anchor="end" size={13.5} weight={500} fill={tone.muted}>real</Label>
    <line x1={tipV[0]} x2={tipV[0]} y1={tipV[1]} y2={cy} stroke={tone.blue} strokeDasharray="3 3" strokeWidth="1.4" />
    <line x1={tipI[0]} x2={tipI[0]} y1={tipI[1]} y2={cy} stroke={tone.teal} strokeDasharray="3 3" strokeWidth="1.4" />
    {arc && <path d={arc.d} fill="none" stroke={tone.amber} strokeWidth="2" />}
    {arc && <Label x={arc.label[0]} y={arc.label[1]} size={14} fill={tone.amber} mono>{Math.abs(lagDegrees) + '°'}</Label>}
    <Arrow x1={cx} y1={cy} x2={tipV[0]} y2={tipV[1]} color={tone.blue} width={3.2} head={11} />
    <Arrow x1={cx} y1={cy} x2={tipI[0]} y2={tipI[1]} color={tone.teal} width={2.6} head={10} dashed="7 4" />
    <circle cx={tipV[0]} cy={cy} r="5" fill={tone.blue} />
    <circle cx={tipI[0]} cy={cy} r="4.5" fill={tone.plot} stroke={tone.teal} strokeWidth="2.2" />
    <Label x={290} y={70} anchor="start" size={14.5} fill={tone.blue}>voltage</Label>
    <line x1={290} x2={320} y1={82} y2={82} stroke={tone.blue} strokeWidth="3" />
    <Label x={290} y={112} anchor="start" size={14.5} fill={tone.teal}>current</Label>
    <line x1={290} x2={320} y1={124} y2={124} stroke={tone.teal} strokeWidth="2.6" strokeDasharray="7 4" />
    <Label x={290} y={160} anchor="start" size={13.5} weight={500} fill={tone.muted}>{lagDegrees > 0 ? 'current lags' : lagDegrees < 0 ? 'current leads' : 'in phase'}</Label>
    <Label x={200} y={282} size={13.5} weight={500} fill={tone.muted}>Both turn anticlockwise · shadows give the waveforms</Label>
  </Schematic>;
}

function PowerTriangle({ power }) {
  const max = Math.max(power.apparent, 0.01);
  const scale = 118 / max;
  const ox = 38;
  const oy = power.reactive >= 0 ? 156 : 28;
  const px = ox + power.active * scale;
  const qy = oy - power.reactive * scale;
  return <Schematic height={210}
    label={`Power triangle. Active power ${fixed(power.active, 2)} watts, reactive power ${fixed(power.reactive, 2)} var and apparent power ${fixed(power.apparent, 2)} volt-amperes. Power factor ${fixed(power.factor, 3)}.`}>
    <Label x={210} y={36} anchor="start" size={16}>Power triangle</Label>
    {power.active * scale >= 4 && <Arrow x1={ox} y1={oy} x2={px} y2={oy} color={tone.blue} width={3} head={10} />}
    {Math.abs(power.reactive * scale) >= 4 && <Arrow x1={px} y1={oy} x2={px} y2={qy} color={tone.amber} width={2.6} head={10} dashed="7 4" />}
    {Math.abs(power.reactive * scale) >= 4 && power.active * scale >= 4
      ? <Arrow x1={ox} y1={oy} x2={px} y2={qy} color={tone.ink} width={2.4} head={10} />
      : <Label x={100} y={192} size={14} weight={500}>{power.active * scale < 4 ? '|S| = |Q|' : '|S| = P'}</Label>}
    <Label x={210} y={75} anchor="start" size={14} fill={tone.blue} mono>{`P ${fixed(power.active, 2)} W`}</Label>
    <Label x={210} y={105} anchor="start" size={14} fill={tone.amber} mono>{`Q ${fixed(power.reactive, 2)} var`}</Label>
    <Label x={210} y={135} anchor="start" size={14} mono>{`|S| ${fixed(power.apparent, 2)} VA`}</Label>
    <Label x={210} y={175} anchor="start" size={14} weight={500} fill={tone.muted}>{`Power factor ${fixed(power.factor, 3)}`}</Label>
  </Schematic>;
}

export function PhasorLab({ initialLag = 30, showPower = false }) {
  const [lag, setLag] = useState(initialLag);
  const [voltage, setVoltage] = useState(5);
  const [current, setCurrent] = useState(0.4);
  const power = sinusoidalPower(voltage, current, lag);
  const lagRadians = lag * Math.PI / 180;
  const playhead = usePlayhead({ duration: 1, rate: 0.25, step: 1 / 16, loop: true });
  const turn = playhead.time;
  const cursor = turn;
  return <Bench
    controls={<>
      <Slider name="RMS voltage" value={voltage} min={1} max={10} step={0.5} format={value => value.toFixed(1) + ' V'} onChange={setVoltage} />
      <Slider name="RMS current" value={current} min={0.1} max={2} step={0.1} format={value => value.toFixed(1) + ' A'} onChange={setCurrent} />
      <Slider name="Current lag" value={lag} min={-90} max={90} step={5} format={value => value + '°'} onChange={setLag} />
    </>}
    metrics={[
      ['Voltage peak', (voltage * Math.SQRT2).toFixed(2) + ' V'],
      ['Current peak', (current * Math.SQRT2).toFixed(2) + ' A'],
      ...(showPower ? [
        ['Active power', power.active.toFixed(2) + ' W'],
        ['Reactive power', power.reactive.toFixed(2) + ' var'],
        ['Apparent power', power.apparent.toFixed(2) + ' VA'],
        ['Power factor', power.factor.toFixed(3), power.factor < 0.8 ? 'signal' : undefined],
      ] : []),
    ]}
    takeaway={showPower
      ? 'Only the part of the current in step with the voltage delivers average power. For fixed amplitudes, moving away from zero phase reduces active power. Reactive power is positive for lag and negative for lead.'
      : 'A phasor is a rotating arrow whose shadow on the real axis traces the waveform. Divide the angle between the arrows by 360° to get the fraction of a cycle between peaks. At 50 Hz, a 90° lag means a delay of 5 ms.'}
    notes={'Single-phase sinusoids in steady state. Each waveform and arrow has unit peak or length, so compare shapes and timing, not size.' + (showPower ? ' The triangle scales its longest side to fit. Read the numbers for the selected root mean square amplitudes.' : '')}>
    <StagePair>
      <PlotStage formula="v = √2 V cos ωt · i = √2 I cos(ωt − φ)" status={lag > 0 ? `CURRENT LAGS ${lag}°` : lag < 0 ? `CURRENT LEADS ${-lag}°` : 'IN PHASE'}
        tone={lag ? 'signal' : 'success'}>
        <PhasorScene lagDegrees={lag} turn={turn} />
        <Playback playhead={playhead} readout={`Slowed · ${fixed(turn, 2)} cycle`} />
      </PlotStage>
      <PlotStage formula="Δt = φ / 360° of a cycle" status={`SHIFT ${fixed(Math.abs(lag) / 360, 3)} CYCLE`}
        captionLeft="Each trace divided by its own peak" captionRight="Cursor: playback time">
        <Trace label="Voltage and current sinusoids normalised by their peak values"
          xLabel="Time (cycles)" yLabel="Fraction of peak" xRange={[0, 1.25]} yRange={[-1.1, 1.1]}
          xTicks={[0, 0.25, 0.5, 0.75, 1, 1.25]} compactXTicks={[0, 0.5, 1]} yTicks={[-1, -0.5, 0, 0.5, 1]}
          lines={[
            { name: 'Voltage reference', data: sampleCurve(0, 1.25, t => Math.cos(2 * Math.PI * t), 200), tone: tone.blue, width: 3 },
            { name: 'Current', data: sampleCurve(0, 1.25, t => Math.cos(2 * Math.PI * t - lagRadians), 200), tone: tone.teal, pattern: 'dashed' },
          ]}
          limits={[{ value: 0, tone: tone.axis, pattern: 'solid' }]}
          cursor={cursor}
          markers={[
            { at: [cursor, Math.cos(2 * Math.PI * cursor)], tone: tone.blue },
            { at: [cursor, Math.cos(2 * Math.PI * cursor - lagRadians)], tone: tone.teal },
          ]} />
      </PlotStage>
    </StagePair>
    {showPower && <PlotStage formula="|S|² = P² + Q² · pf = cos φ" status={`PF ${fixed(power.factor, 3)}`} tone={power.factor < 0.8 ? 'signal' : 'success'}>
      <PowerTriangle power={power} />
    </PlotStage>}
  </Bench>;
}

/* ───────────────────────── Impedance and filter response ───────────────────────── */

function FilterScene({ mode, resistance, result, ratio, phase }) {
  const top = 54;
  const bottom = 136;
  const magnitude = result.magnitude;
  const shift = (result.phaseDegrees ?? 0) * Math.PI / 180;
  const stripTop = 172;
  const stripH = 84;
  const wave = (amplitude, offset) => Array.from({ length: 141 }, (_, index) => {
    const s = index / 140 * 2;
    const value = amplitude * Math.cos(2 * Math.PI * (s - 2 + phase) + offset);
    return `${index ? 'L' : 'M'}${(28 + index * 2.5).toFixed(1)} ${(stripTop + stripH / 2 - 34 * value).toFixed(1)}`;
  }).join(' ');
  return <Schematic height={290}
    label={`${mode === 'rc' ? 'RC low-pass filter with output across the capacitor' : 'Series RLC band-pass with output across the resistor'}. At ${fixed(ratio, 1)} times the reference frequency the output is ${fixed(100 * magnitude, 1)} percent of the input with a phase of ${fixed(result.phaseDegrees ?? 0, 1)} degrees.`}>
    <Label x={388} y={25} anchor="end" size={15}>{mode === 'rc' ? 'RC low-pass' : 'Series RLC band-pass'}</Label>
    <Wire points={[[44, 82], [44, top], [mode === 'rc' ? 96 : 76, top]]} />
    <Source from={[44, 118]} to={[44, 82]} ac />
    {mode === 'rc'
      ? <>
        <Resistor from={[96, top]} to={[176, top]} />
        <Wire points={[[176, top], [250, top], [250, 78]]} />
        <Capacitor from={[250, 78]} to={[250, 116]} color={tone.teal} />
        <Wire points={[[250, 116], [250, bottom], [44, bottom], [44, 118]]} />
        <Label x={136} y={top - 18} size={14} mono>400 Ω</Label>
        <Label x={266} y={102} anchor="start" size={14} mono>100 µF</Label>
        <Wire points={[[250, top], [320, top]]} />
        <Wire points={[[250, bottom], [320, bottom]]} />
      </>
      : <>
        <Inductor from={[76, top]} to={[140, top]} />
        <Capacitor from={[140, top]} to={[188, top]} />
        <Wire points={[[188, top], [250, top], [250, 70]]} />
        <Resistor from={[250, 70]} to={[250, 122]} color={tone.teal} />
        <Wire points={[[250, 122], [250, bottom], [44, bottom], [44, 118]]} />
        <Label x={108} y={top - 18} size={14} mono>10 mH</Label>
        <Label x={164} y={top - 18} size={14} mono>100 µF</Label>
        <Label x={266} y={100} anchor="start" size={14} mono>{resistance + ' Ω'}</Label>
        <Wire points={[[250, top], [320, top]]} />
        <Wire points={[[250, bottom], [320, bottom]]} />
      </>}
    <Joint x={320} y={top} color={tone.teal} r={4.5} />
    <Joint x={320} y={bottom} color={tone.teal} r={4.5} />
    <Label x={332} y={top + 5} anchor="start" size={14} fill={tone.teal}>out</Label>
    <Label x={332} y={bottom + 5} anchor="start" size={14} weight={500} fill={tone.muted}>0 V</Label>
    <Label x={20} y={104} anchor="end" size={14} fill={tone.blue}>in</Label>

    <Label x={28} y={stripTop - 8} anchor="start" size={13.5} fill={tone.blue}>input (dashed)</Label>
    <Label x={378} y={stripTop - 8} anchor="end" size={13.5} fill={tone.teal}>{`output ×${fixed(magnitude, 2)} · ${fixed(result.phaseDegrees ?? 0, 0)}°`}</Label>
    <rect x={28} y={stripTop} width={350} height={stripH} rx="4" fill="none" stroke={tone.grid} />
    <line x1={28} x2={378} y1={stripTop + stripH / 2} y2={stripTop + stripH / 2} stroke={tone.grid} />
    <path d={wave(1, 0)} fill="none" stroke={tone.blue} strokeWidth="2" strokeDasharray="6 4" />
    <path d={wave(magnitude, shift)} fill="none" stroke={tone.teal} strokeWidth="2.8" />
    <Label x={203} y={stripTop + stripH + 22} size={13.5} weight={500} fill={tone.muted}>two cycles at the selected frequency, same scale</Label>
  </Schematic>;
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
  const selectMode = value => {
    setMode(value);
    setRatio(1);
  };
  const edges = halfPowerEdges(resistance, inductance, capacitance);
  const maximum = mode === 'rc' ? 20 : 5;
  const playhead = usePlayhead({ duration: 1, rate: 0.4, step: 1 / 8, loop: true });
  const db = decibels(result.magnitude);
  const passing = db >= -3.0103;
  return <Bench
    controls={<>
      <Select name="Filter output" value={mode} onChange={selectMode}
        choices={[['rc', 'RC capacitor voltage'], ['rlc', 'Series RLC resistor voltage']]} />
      <Slider name="Frequency ratio" value={ratio} min={0.1} max={maximum} step={0.1} format={value => value.toFixed(1) + ' × reference'} onChange={setRatio} />
      {mode === 'rlc' && <Slider name="Series resistance" value={resistance} min={5} max={40} format={value => value + ' Ω'} onChange={setResistance} />}
    </>}
    metrics={[
      [mode === 'rc' ? 'Corner' : 'Resonance', referenceFrequency.toFixed(2) + ' Hz'],
      ['Selected frequency', (ratio * referenceFrequency).toFixed(2) + ' Hz'],
      ...(mode === 'rlc' ? [['Half-power width', edges.width.toFixed(2) + ' Hz']] : []),
      ['Voltage ratio', result.magnitude.toFixed(4)],
      ['Magnitude', db.toFixed(2) + ' dB', passing ? 'success' : undefined],
      ['Phase', result.phaseDegrees.toFixed(2) + '°'],
      ['Input impedance magnitude', result.impedanceMagnitude.toFixed(1) + ' Ω'],
    ]}
    takeaway={mode === 'rc'
      ? 'A capacitor passes more current as frequency rises, so less signal stays across it. Well below the corner the output follows the input. At the corner it is 3 dB down and 45° behind. Far above the corner the fall approaches 20 dB per tenfold rise in frequency.'
      : 'At resonance the inductor and capacitor cancel, so the whole input appears across the resistor in phase. The two marks at half power move further apart as resistance rises. The peak stays at a voltage ratio of one.'}
    notes="Ideal source, unloaded voltage output and ideal components. RC uses 400 Ω and 100 µF. Series RLC uses 10 mH and 100 µF with the selected resistance. The frequency axis ends at 20 times the corner for RC and 5 times resonance for RLC. Values below −50 dB appear at the plot floor. The waveform strip is slowed to show the shape and timing.">
    <StagePair>
      <PlotStage formula={mode === 'rc' ? 'H = 1 / (1 + jωRC)' : 'H = R / (R + jωL + 1/(jωC))'}
        status={passing ? 'IN PASSBAND' : 'ATTENUATED'} tone={passing ? 'success' : 'signal'}>
        <FilterScene mode={mode} resistance={resistance} result={result} ratio={ratio} phase={playhead.time} />
        <Playback playhead={playhead} readout={`${fixed(ratio * referenceFrequency, 2)} Hz · slowed`} />
      </PlotStage>
      <PlotStage formula={mode === 'rc' ? 'f_c = 1 / (2πRC)' : 'f₀ = 1 / (2π√(LC))'} status={`${fixed(db, 1)} dB`}
        captionLeft={(mode === 'rc' ? 'Corner ' : 'Resonance ') + fixed(referenceFrequency, 2) + ' Hz'} captionRight="Dot: selected frequency">
        <Trace label="Filter voltage gain in decibels against frequency relative to cutoff or resonance"
          xLabel="Frequency / reference frequency" yLabel="Voltage gain (dB)" xRange={[0, maximum]} yRange={[frequencyPlotFloor, 2]}
          xTicks={mode === 'rc' ? [0, 1, 5, 10, 15, 20] : [0, 1, 2, 3, 4, 5]}
          compactXTicks={mode === 'rc' ? [1, 5, 10, 20] : [0, 1, 3, 5]}
          yTicks={[-50, -40, -30, -20, -10, 0]}
          lines={[{ name: mode === 'rc' ? 'Capacitor output' : 'Resistor output', data: sampleCurve(0, maximum, value => plottedDecibels(response(value).magnitude), 300), tone: tone.teal }]}
          limits={[
            { name: 'Half power (−3 dB)', value: -3.0103, tone: tone.amber },
            { name: mode === 'rc' ? 'Corner' : 'Resonance', value: 1, vertical: true, tone: tone.muted, pattern: 'dotted' },
          ]}
          cursor={ratio}
          markers={[
            ...(mode === 'rlc' ? [edges.low, edges.high].map(hz => ({ at: [hz/referenceFrequency, -3.0103], tone: tone.amber })) : []),
            { at: [ratio, plottedDecibels(result.magnitude)], tone: tone.ink },
          ]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}
