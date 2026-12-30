import React, { useState } from 'react';
import { StagePair, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { Bench, Label, Playback, Schematic, Select, Trace, sampleCurve, tone, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { Capacitor, Inductor, Joint, Resistor, Source, Switch, Wire } from './circuit.jsx';
import {
  cornerRatios, halfPowerEdges, firstOrderStep, rcLowPass, seriesRlcFilter, seriesRlcOvershoot, seriesRlcParameters, seriesRlcStep, sinusoidalPower,
} from './models.js';

const capacitance = 100e-6;
const inductance = 10e-3;
const frequencyPlotFloor = -50;
const decibels = magnitude => 20 * Math.log10(magnitude);
const plottedDecibels = magnitude => Math.max(frequencyPlotFloor, decibels(magnitude));
const shortTicks = [0, 2, 4, 6, 8, 10];
const ringTicks = [0, 5, 10, 15, 20, 25];

/* ───────────────────────── RC, RL and RLC step responses ───────────────────────── */

function StepScene({ mode, resistance, fraction, time }) {
  const top = 70;
  const bottom = 196;
  const closed = time > 0;
  const gauge = { x: 362, top: 70, height: 126, max: 1.5 };
  const level = value => gauge.top + gauge.height * (1 - Math.min(gauge.max, Math.max(0, value)) / gauge.max);
  const output = mode === 'rl' ? 'inductor current' : 'capacitor voltage';
  return <Schematic height={229}
    label={`${mode === 'rc' ? 'RC' : mode === 'rl' ? 'RL' : 'Series RLC'} circuit with a ${resistance} ohm resistor. The switch ${closed ? 'is closed' : 'closes at time zero'}. The ${output} is ${fixed(100 * fraction, 1)} percent of its final value.`}>
    <Label x={12} y={24} anchor="start" size={17}>{mode === 'rc' ? 'RC circuit' : mode === 'rl' ? 'RL circuit' : 'Series RLC circuit'}</Label>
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
    <Label x={74} y={140} anchor="start" size={17} mono>5 V</Label>
    <Label x={94} y={top - 22} size={17} weight={500} fill={tone.muted}>t = 0</Label>
    <Label x={157} y={top - 22} size={17} mono>{resistance + ' Ω'}</Label>
    {mode === 'rlc' && <Label x={235} y={top - 22} size={17} mono>10 mH</Label>}
    {mode !== 'rl' && <Label x={mode === 'rlc' ? 265 : 240} y={137} anchor="end" size={17} mono fill={tone.teal}>100 µF</Label>}
    {mode === 'rl' && <>
      <Label x={239} y={137} anchor="end" size={17} mono fill={tone.teal}>10 mH</Label>
      {closed && <Arrow x1={256} y1={116} x2={256} y2={150} color={tone.teal} width={1.5 + 3 * Math.min(1, fraction)} head={9} />}
    </>}
    {mode !== 'rl' && <>
      <Label x={mode === 'rlc' ? 284 : 258} y={118} size={17} weight={700} fill={tone.teal}>+</Label>
      <Label x={mode === 'rlc' ? 284 : 258} y={162} size={17} weight={700} fill={tone.teal}>−</Label>
    </>}

    <rect x={gauge.x - 10} y={gauge.top} width="20" height={gauge.height} rx="4" fill="none" stroke={tone.muted} strokeWidth="1.5" />
    <rect x={gauge.x - 6} y={level(fraction)} width="12" height={gauge.top + gauge.height - level(fraction)} rx="2" fill={tone.teal} fillOpacity="0.7" />
    <line x1={gauge.x - 16} x2={gauge.x + 16} y1={level(1)} y2={level(1)} stroke={tone.amber} strokeWidth="2.2" strokeDasharray="5 3" />
    <Label x={gauge.x} y={gauge.top - 10} size={17} weight={500} fill={tone.muted}>final</Label>
    <Label x={gauge.x} y={gauge.top + gauge.height + 20} size={17} mono fill={tone.teal}>{fixed(100 * fraction, 0) + '%'}</Label>
  </Schematic>;
}

export function TransientLab({ initialMode = 'rc' }) {
  const [mode, setMode] = useState(initialMode);
  const [resistance, setResistance] = useState(10);
  const [previous, setPrevious] = useState(10);
  const ringing = mode === 'rlc';
  const referenceR = ringing ? 20 : previous;
  const referenceTau = mode === 'rl' ? inductance / referenceR : referenceR * capacitance;
  const critical = seriesRlcParameters(20, inductance, capacitance);
  const reference = ms => ringing ? seriesRlcStep(ms / 1000, critical) : firstOrderStep(ms / 1000, referenceTau, 0, 1);
  const timeConstant = mode === 'rl' ? inductance / resistance : resistance * capacitance;
  const parameters = seriesRlcParameters(resistance, inductance, capacitance);
  const fraction = mode === 'rlc'
    ? milliseconds => seriesRlcStep(milliseconds / 1000, parameters)
    : milliseconds => firstOrderStep(milliseconds / 1000, timeConstant, 0, 1);
  const ticks = ringing ? ringTicks : shortTicks;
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
      {!ringing && <Select name="Circuit topology" value={mode} onChange={setMode}
        choices={[['rc', 'RC capacitor voltage'], ['rl', 'RL inductor current']]} />}
      <div onPointerDownCapture={() => setPrevious(resistance)} onFocusCapture={() => setPrevious(resistance)}>
        <Slider name="Series resistance" value={resistance} min={5} max={50} format={value => value + ' Ω'} onChange={setResistance} />
      </div>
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
    notes={'An ideal 5 V step starts from zero stored energy. The gauge and curve show the fraction of the final value. ' +
      (ringing ? 'The dashed curve marks critical damping at 20 Ω. At that setting both curves coincide.' :
        'Both circuits use the same 10 ms window. The dashed curve keeps the resistance from the start of a drag or keyboard adjustment. At 50 Ω the capacitor is still charging after 10 ms, at about 86% of its final voltage.')}>
    <StagePair>
      <PlotStage formula={mode === 'rc' ? 'τ = RC' : mode === 'rl' ? 'τ = L / R' : 'Critical resistance = 2√(L/C)'} status={status}
        tone={mode === 'rlc' && underdamped ? 'signal' : 'primary'}>
        <StepScene mode={mode} resistance={resistance} fraction={current} time={now} />
        <Playback playhead={playhead} readout={`t ${fixed(now, 2)} ms · ${fixed(100 * current, 1)}% of final`} />
      </PlotStage>
      <PlotStage formula={mode === 'rlc' ? 'Capacitor voltage after switching' : <span>Value = final × (1 − e<sup>−t/τ</sup>)</span>}
        status={mode === 'rlc' ? `OVERSHOOT ${fixed(100 * overshoot, 1)}%` : '63.2% AT ONE τ'}
        tone={mode === 'rlc' && overshoot > 0 ? 'signal' : 'primary'}
        captionLeft={`Final ${finalState}`} captionRight="Cursor at playback time">
        <Trace label="Step response as a fraction of the final state against time"
          xLabel="Time (ms)" yLabel="Fraction of final value" xRange={[0, windowMs]} yRange={[0, ringing ? 1.6 : 1.1]}
          xTicks={ticks} compactXTicks={ticks} yTicks={ringing ? [0, .5, 1, 1.5] : [0, .25, .5, .75, 1]}
          lines={[
            { name: (mode === 'rl' ? 'Current' : 'Voltage') + ' · ' + resistance + ' Ω', data: sampleCurve(0, windowMs, fraction, 250), tone: tone.teal },
            { name: (ringing ? 'Critical' : 'Start') + ' · ' + referenceR + ' Ω', data: sampleCurve(0, windowMs, reference, 250), tone: tone.muted, pattern:'dashed', width:1.6 },
          ]}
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

const currentFullScale = 0.5;

function PhasorScene({ lagDegrees, turn, voltage, current, showPower }) {
  const cx = 150;
  const cy = 142;
  const r = 110;
  const voltageLength = r * voltage / 10;
  const currentLength = showPower ? r * current / currentFullScale : r;

  const lag = lagDegrees * Math.PI / 180;
  const theta = 2 * Math.PI * turn;
  const tipV = [cx + voltageLength * Math.cos(theta), cy - voltageLength * Math.sin(theta)];
  const tipI = [cx + currentLength * Math.cos(theta - lag), cy - currentLength * Math.sin(theta - lag)];
  const arc = Math.abs(lag) > 0.02 && (() => {
    const radius = 0.6 * Math.min(voltageLength, currentLength);
    const a1 = theta;
    const a2 = theta - lag;
    const p1 = [cx + radius * Math.cos(a1), cy - radius * Math.sin(a1)];
    const p2 = [cx + radius * Math.cos(a2), cy - radius * Math.sin(a2)];
    return { d: `M${p1[0]} ${p1[1]}A${radius} ${radius} 0 0 ${lag > 0 ? 1 : 0} ${p2[0]} ${p2[1]}` };
  })();
  const phase = lagDegrees === 0
    ? 'Current and voltage are in phase'
    : `Current ${lagDegrees > 0 ? 'lags' : 'leads'} voltage by ${Math.abs(lagDegrees)} degrees`;
  const currentScale = showPower ? `${currentFullScale} A RMS` : 'a peak of one';
  return <Schematic height={274}
    label={`Rotating voltage and current phasors. ${phase}. The horizontal shadows show timing. The circle represents 10 V RMS for voltage and ${currentScale} for current.`}>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={tone.grid} strokeWidth="1.2" />
    <line x1={cx - r - 14} x2={cx + r + 14} y1={cy} y2={cy} stroke={tone.axis} strokeWidth="1.4" />
    <line x1={cx} x2={cx} y1={cy - r - 14} y2={cy + r + 14} stroke={tone.axis} strokeWidth="1.4" />
    {Math.abs(tipV[1] - cy) > 5 && <>
      <line x1={tipV[0]} x2={tipV[0]} y1={tipV[1]} y2={cy} stroke={tone.blue} strokeDasharray="3 3" strokeWidth="1.4" />
      <circle cx={tipV[0]} cy={cy} r="5" fill={tone.blue} />
    </>}
    {Math.abs(tipI[1] - cy) > 5 && <>
      <line x1={tipI[0]} x2={tipI[0]} y1={tipI[1]} y2={cy} stroke={tone.teal} strokeDasharray="3 3" strokeWidth="1.4" />
      <circle cx={tipI[0]} cy={cy} r="4.5" fill={tone.plot} stroke={tone.teal} strokeWidth="2.2" />
    </>}
    {arc && <path d={arc.d} fill="none" stroke={tone.amber} strokeWidth="2.5" />}
    <Arrow x1={cx} y1={cy} x2={tipV[0]} y2={tipV[1]} color={tone.blue} width={5} head={Math.min(16, voltageLength * .6)} />
    <g stroke={tone.plot} strokeWidth="1">
      <Arrow x1={cx} y1={cy} x2={tipI[0]} y2={tipI[1]} color={tone.teal} width={3} head={Math.min(13, currentLength * .6)} dashed="7 5" />
    </g>
    <Label x={282} y={58} anchor="start" size={17} fill={tone.blue}>Voltage</Label>
    <line x1={282} x2={334} y1={71} y2={71} stroke={tone.blue} strokeWidth="5" />
    {showPower && <Label x={282} y={94} anchor="start" size={17} fill={tone.blue}>{voltage.toFixed(1) + ' V'}</Label>}
    <Label x={282} y={129} anchor="start" size={17} fill={tone.teal}>Current</Label>
    <line x1={282} x2={334} y1={142} y2={142} stroke={tone.teal} strokeWidth="3" strokeDasharray="7 5" />
    {showPower && <Label x={282} y={165} anchor="start" size={17} fill={tone.teal}>{current.toFixed(1) + ' A'}</Label>}
    <Label x={282} y={201} anchor="start" size={17} fill={tone.amber}>{lagDegrees > 0 ? 'Lags' : lagDegrees < 0 ? 'Leads' : 'In phase'}</Label>
    <Label x={282} y={226} anchor="start" size={17} fill={tone.amber}>{Math.abs(lagDegrees)+'°'}</Label>
  </Schematic>;
}

function PowerTriangle({ power }) {
  const max = power.apparent < 1 ? power.apparent : Math.max(power.apparent, 2);
  const scale = 118 / max;
  const ox = 38;
  const oy = power.reactive >= 0 ? 156 : 28;
  const px = ox + power.active * scale;
  const qy = oy - power.reactive * scale;
  return <Schematic height={210}
    label={`Power triangle. Active power ${fixed(power.active, 2)} watts, reactive power ${fixed(power.reactive, 2)} var and apparent power ${fixed(power.apparent, 2)} volt-amperes. Power factor ${fixed(power.factor, 3)}.`}>
    <Label x={193} y={36} anchor="start" size={17}>Power triangle</Label>
    {power.active * scale >= 1 && <Arrow x1={ox} y1={oy} x2={px} y2={oy} color={tone.blue} width={3} head={Math.min(10,(px-ox)*.7)} />}
    {Math.abs(power.reactive * scale) >= 1 && <Arrow x1={px} y1={oy} x2={px} y2={qy} color={tone.amber} width={2.6} head={Math.min(10,Math.abs(qy-oy)*.7)} dashed="7 4" />}
    {Math.abs(power.reactive * scale) >= 1 && power.active * scale >= 1
      ? <Arrow x1={ox} y1={oy} x2={px} y2={qy} color={tone.ink} width={2.4} head={10} />
      : <Label x={100} y={192} size={17} weight={500}>{power.active * scale < 1 ? '|S| = |Q|' : '|S| = P'}</Label>}
    <Label x={193} y={75} anchor="start" size={17} fill={tone.blue} mono>{`P ${fixed(power.active, 2)} W`}</Label>
    <Label x={193} y={105} anchor="start" size={17} fill={tone.amber} mono>{`Q ${fixed(power.reactive, 2)} var`}</Label>
    <Label x={193} y={135} anchor="start" size={17} mono>{`|S| ${fixed(power.apparent, 2)} VA`}</Label>
    <Label x={193} y={175} anchor="start" size={17} weight={500} fill={tone.muted}>{`Power factor ${fixed(power.factor, 3)}`}</Label>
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
  const peak = voltage * Math.SQRT2;
  const vScale = showPower ? 1 : peak;
  const voltsAt = t => vScale * Math.cos(2 * Math.PI * t);
  const currentAt = t => Math.cos(2 * Math.PI * t - lagRadians);

  return <Bench
    controls={<>
      <Slider name="RMS voltage" value={voltage} min={1} max={10} step={0.5} format={value => value.toFixed(1) + ' V'} onChange={setVoltage} />
      {showPower && <Slider name="RMS current" value={current} min={0.1} max={currentFullScale} step={0.1} format={value => value.toFixed(1) + ' A'} onChange={setCurrent} />}
      <Slider name="Current lag" value={lag} min={-90} max={90} step={5} format={value => value + '°'} onChange={setLag} />
    </>}
    metrics={[
      ['Voltage peak', (voltage * Math.SQRT2).toFixed(2) + ' V'],
      ...(showPower ? [
        ['Current peak', (current * Math.SQRT2).toFixed(2) + ' A'],
        ['Active power', power.active.toFixed(2) + ' W'],
        ['Reactive power', power.reactive.toFixed(2) + ' var'],
        ['Apparent power', power.apparent.toFixed(2) + ' VA'],
        ['Power factor', power.factor.toFixed(3), power.factor < 0.8 ? 'signal' : undefined],
      ] : []),
    ]}
    takeaway={showPower
      ? 'Only the part of the current in step with the voltage delivers average power. For fixed amplitudes, moving away from zero phase reduces active power. Reactive power is positive for lag and negative for lead.'
      : 'A phasor is a rotating arrow whose shadow on the real axis traces the waveform. Divide the angle between the arrows by 360° to get the fraction of a cycle between peaks. At 50 Hz, a 90° lag means a delay of 5 ms.'}
    notes={showPower
      ? `The solid voltage arrow reaches the circle at 10 V RMS and the dashed current arrow at ${currentFullScale} A RMS. At 0° the arrows point the same way. The traces divide each wave by its peak to compare timing. The triangle keeps the same scale from 1 to 2 VA. Outside this range it resizes to fit. Read the values beside it.`
      : 'The solid arrow reaches the circle at 10 V RMS. Its horizontal shadow gives the voltage. The dashed arrow and lower trace show current timing only, with peak set to one. Both turn anticlockwise.'}>
    <StagePair>
      <PlotStage formula="Peak voltage = √2 × RMS voltage" status={lag > 0 ? `CURRENT LAGS ${lag}°` : lag < 0 ? `CURRENT LEADS ${-lag}°` : 'IN PHASE'}
        tone={lag ? 'signal' : 'success'}>
        <PhasorScene lagDegrees={lag} turn={turn} voltage={voltage} current={current} showPower={showPower} />
        <Playback playhead={playhead} readout={`Slowed · ${fixed(turn, 2)} cycle`} />
      </PlotStage>
      <PlotStage formula="Delay = lag / 360° of a cycle" status={`SHIFT ${fixed(Math.abs(lag) / 360, 3)} CYCLE`}
        captionLeft={showPower ? 'Each trace divided by its peak' : 'Solid voltage and dashed current timing'} captionRight="Cursor at playback time">
        <Trace label={showPower ? 'Voltage and current relative to their peaks' : 'Voltage, peak and RMS level in volts'}
          xLabel="Time (cycles)" yLabel={showPower ? 'Fraction of peak' : 'Voltage (V)'} xRange={[0, 1.25]} yRange={showPower ? [-1.1, 1.1] : [-15, 15]}
          xTicks={[0, .25, .5, .75, 1, 1.25]} compactXTicks={[0, .25, .5, .75, 1, 1.25]} yTicks={showPower ? [-1, -.5, 0, .5, 1] : [-15, -10, -5, 0, 5, 10, 15]}
          lines={[
            {name:'Voltage',data:sampleCurve(0,1.25,voltsAt,200),tone:tone.blue, width:3},
            ...(showPower ? [{name:'Current',data:sampleCurve(0,1.25,currentAt,200),tone:tone.teal,pattern:'dashed'}] : []),
          ]}
          limits={showPower ? [{value:0,tone:tone.axis,pattern:'solid'}] : [{value:voltage,tone:tone.amber,pattern:'dashed',name:'RMS voltage'}]}
          cursor={cursor}
          markers={[
            {at:[cursor,voltsAt(cursor)],tone:tone.blue},
            showPower ? {at:[cursor,currentAt(cursor)],tone:tone.teal} : {at:[1,peak],tone:tone.ink,name:'Peak'},
          ]} />
        {!showPower && <Trace label="Current timing with peak normalised to one"
          xLabel="Time (cycles)" yLabel="Current ÷ peak" xRange={[0,1.25]} yRange={[-1.1,1.1]} height={190}
          xTicks={[0,.25,.5,.75,1,1.25]} compactXTicks={[0,.25,.5,.75,1,1.25]} yTicks={[-1,0,1]}
          lines={[{name:'Current timing',data:sampleCurve(0,1.25,currentAt,200),tone:tone.teal,pattern:'dashed'}]}
          cursor={cursor} markers={[{at:[cursor,currentAt(cursor)],tone:tone.teal}]} />}
      </PlotStage>
    </StagePair>
    {showPower && <PlotStage formula="|S|² = P² + Q²" status={`Power factor ${fixed(power.factor, 3)}`} tone={power.factor < 0.8 ? 'signal' : 'success'}>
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
  return <Schematic height={274}
    label={`${mode === 'rc' ? 'RC low-pass filter with output across the capacitor' : 'Series RLC band-pass with output across the resistor'}. At ${ratio} times the reference frequency the output is ${fixed(100 * magnitude, 1)} percent of the input with a phase of ${fixed(result.phaseDegrees ?? 0, 1)} degrees.`}>
    <Label x={388} y={23} anchor="end" size={17}>{mode === 'rc' ? 'RC low-pass' : 'Series RLC band-pass'}</Label>
    <Wire points={[[44, 82], [44, top], [mode === 'rc' ? 96 : 76, top]]} />
    <Source from={[44, 118]} to={[44, 82]} ac />
    {mode === 'rc'
      ? <>
        <Resistor from={[96, top]} to={[176, top]} />
        <Wire points={[[176, top], [250, top], [250, 78]]} />
        <Capacitor from={[250, 78]} to={[250, 116]} color={tone.teal} />
        <Wire points={[[250, 116], [250, bottom], [44, bottom], [44, 118]]} />
        <Label x={136} y={top - 18} size={17} mono>400 Ω</Label>
        <Label x={277} y={102} anchor="start" size={17} mono>100 µF</Label>
        <Wire points={[[250, top], [320, top]]} />
        <Wire points={[[250, bottom], [320, bottom]]} />
      </>
      : <>
        <Inductor from={[76, top]} to={[140, top]} />
        <Capacitor from={[140, top]} to={[188, top]} />
        <Wire points={[[188, top], [250, top], [250, 70]]} />
        <Resistor from={[250, 70]} to={[250, 122]} color={tone.teal} />
        <Wire points={[[250, 122], [250, bottom], [44, bottom], [44, 118]]} />
        <Label x={94} y={top - 18} size={17} mono>10 mH</Label>
        <Label x={165} y={top - 18} size={17} mono>100 µF</Label>
        <Label x={277} y={100} anchor="start" size={17} mono>{resistance + ' Ω'}</Label>
        <Wire points={[[250, top], [320, top]]} />
        <Wire points={[[250, bottom], [320, bottom]]} />
      </>}
    <Joint x={320} y={top} color={tone.teal} r={4.5} />
    <Joint x={320} y={bottom} color={tone.teal} r={4.5} />
    <Label x={332} y={top + 5} anchor="start" size={17} fill={tone.teal}>out</Label>
    <Label x={332} y={bottom + 5} anchor="start" size={17} weight={500} fill={tone.muted}>0 V</Label>
    <Label x={22} y={104} anchor="end" size={17} fill={tone.blue}>in</Label>

    <Label x={28} y={stripTop - 8} anchor="start" size={17} fill={tone.blue}>input (dashed)</Label>
    <Label x={378} y={stripTop - 8} anchor="end" size={17} fill={tone.teal}>{`output ×${fixed(magnitude, 2)} · ${fixed(result.phaseDegrees ?? 0, 0)}°`}</Label>
    <rect x={28} y={stripTop} width={350} height={stripH} rx="4" fill="none" stroke={tone.grid} />
    <line x1={28} x2={378} y1={stripTop + stripH / 2} y2={stripTop + stripH / 2} stroke={tone.grid} />
    <path d={wave(1, 0)} fill="none" stroke={tone.blue} strokeWidth="2" strokeDasharray="6 4" />
    <path d={wave(magnitude, shift)} fill="none" stroke={tone.teal} strokeWidth="2.8" />
  </Schematic>;
}

export function FrequencyLab({ initialMode = 'rc', initialRatio = 1, ratioOnly = false }) {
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
  const lowPass = mode === 'rc';
  const horizontal = lowPass ? Math.log10(ratio) : ratio;
  const plotGain = magnitude => ratioOnly ? magnitude : plottedDecibels(magnitude);
  const curve = sampleCurve(lowPass ? -1 : 0, lowPass ? 2 : 5,
    x => plotGain(response(lowPass ? 10 ** x : x).magnitude), 300);
  const playhead = usePlayhead({ duration: 1, rate: 0.4, step: 1 / 8, loop: true });
  const db = decibels(result.magnitude);
  const passing = db >= -3.0103;
  return <Bench
    controls={<>
      {!ratioOnly && <Select name="Filter output" value={mode} onChange={selectMode}
        choices={[['rc', 'RC capacitor voltage'], ['rlc', 'Series RLC resistor voltage']]} />}
      {lowPass
        ? <Slider name="Frequency ratio" value={cornerRatios.indexOf(ratio)} min={0} max={cornerRatios.length-1}
          format={i => cornerRatios[i] + ' × corner'} onChange={i => setRatio(cornerRatios[i])} />
        : <Slider name="Frequency ratio" value={ratio} min={0.1} max={5} step={0.1}
          format={value => value.toFixed(1) + ' × resonance'} onChange={setRatio} />}
      {mode === 'rlc' && <Slider name="Series resistance" value={resistance} min={5} max={40} format={value => value + ' Ω'} onChange={setResistance} />}
    </>}
    metrics={[
      [mode === 'rc' ? 'Corner' : 'Resonance', referenceFrequency.toFixed(2) + ' Hz'],
      ['Selected frequency', (ratio * referenceFrequency).toFixed(2) + ' Hz'],
      ...(mode === 'rlc' ? [['Half-power width', edges.width.toFixed(2) + ' Hz']] : []),
      ['Voltage ratio', result.magnitude.toFixed(4)],
      ...(ratioOnly ? [] : [['Magnitude', db.toFixed(2) + ' dB', passing ? 'success' : undefined]]),
      ['Phase', result.phaseDegrees.toFixed(2) + '°'],
      ['Input impedance magnitude', result.impedanceMagnitude.toFixed(1) + ' Ω'],
    ]}
    takeaway={ratioOnly ? 'At the corner the output is about 0.71 of the input and 45 degrees behind. At ten times the corner it is about one tenth.'
      : lowPass
      ? 'A capacitor passes more current as frequency rises, so less signal stays across it. Well below the corner the output follows the input. At the corner it is 3 dB down and 45° behind. Far above the corner the fall approaches 20 dB per tenfold rise in frequency.'
      : 'At resonance the inductor and capacitor cancel, so the whole input appears across the resistor in phase. The two marks at half power move further apart as resistance rises. The peak stays at a voltage ratio of one.'}
    notes={'Ideal source and components, with no load. The strip shows two slowed cycles on one voltage scale. ' +
      (lowPass ? 'RC uses 400 Ω and 100 µF. Equal widths multiply frequency by the same factor. The slider follows this scale with rounded steps from 0.1 to 100 times the corner.' :
        'Series RLC uses 10 mH and 100 µF. The linear axis runs to five times resonance. Values below −50 dB appear at the plot floor.')}>
    <StagePair>
      <PlotStage formula={ratioOnly ? 'Gain = output amplitude / input amplitude' :
        lowPass ? 'H = 1 / (1 + jωRC)' : 'H = R / (R + jωL + 1/(jωC))'}
        status={ratioOnly ? undefined : passing ? 'IN PASSBAND' : 'ATTENUATED'} tone={passing ? 'success' : 'signal'}>
        <FilterScene mode={mode} resistance={resistance} result={result} ratio={ratio} phase={playhead.time} />
        <Playback playhead={playhead} readout={`${fixed(ratio * referenceFrequency, 2)} Hz · slowed`} />
      </PlotStage>
      <PlotStage formula={lowPass ? 'Corner = 1 / (2πRC)' : 'Resonance = 1 / (2π√(LC))'}
        status={ratioOnly ? fixed(result.magnitude,3) + ' × input' : fixed(db,2) + ' dB'}
        captionLeft={(lowPass ? 'Corner ' : 'Resonance ') + fixed(referenceFrequency, 2) + ' Hz'}
        captionRight={lowPass && !ratioOnly ? '10 to 100 × corner drops 19.96 dB' : 'Dot at selected frequency'}>
        <Trace label={ratioOnly ? 'Voltage ratio against multiples of the corner frequency' : 'Voltage gain in decibels against relative frequency'}
          xLabel={lowPass ? 'Frequency ÷ corner frequency' : 'Frequency ÷ resonance'}
          yLabel={ratioOnly ? 'Voltage ratio' : 'Voltage gain (dB)'}
          xRange={lowPass ? [-1,2] : [0,5]} yRange={ratioOnly ? [0,1] : [frequencyPlotFloor,2]}
          xTicks={lowPass ? [] : [0,1,2,3,4,5]} compactXTicks={lowPass ? [] : [0,1,2,3,4,5]}
          yTicks={ratioOnly ? [0,.25,.5,.75,1] : [-50,-40,-30,-20,-10,0]}
          lines={[{name:lowPass ? 'Capacitor output' : 'Resistor output', data:curve, tone:tone.teal}]}
          limits={[
            ...(ratioOnly ? [] : [{name:'Half power (−3 dB)', value:-3.0103, tone:tone.amber}]),
            {name:lowPass ? 'Corner' : 'Resonance', value:lowPass ? 0 : 1, vertical:true, tone:tone.muted, pattern:'dotted'},
          ]}
          cursor={horizontal}
          overlay={lowPass ? (x,y,{bottom})=><>
            {[-1,0,1,2].map(n=><text key={n} x={x(n)} y={bottom+18}
              textAnchor={n===2?'end':n===-1?'start':'middle'}>{10**n}</text>)}
            {!ratioOnly && <>
              <Arrow x1={x(1)} x2={x(1)} y1={y(-20.04)} y2={y(-40)} doubleEnded color={tone.blue} />
              <line x1={x(1)} x2={x(2)} y1={y(-40)} y2={y(-40)} stroke={tone.blue} strokeDasharray="5 4" />
              <Label x={x(.92)} y={y(-35)+4} size={13} anchor="end" fill={tone.blue}>≈ 20 dB</Label>
            </>}
          </> : undefined}
          markers={[
            ...(!lowPass ? [edges.low, edges.high].map(hz => ({at:[hz/referenceFrequency,-3.0103],tone:tone.amber})) : []),
            {at:[horizontal,plotGain(result.magnitude)],tone:tone.ink},
          ]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}
