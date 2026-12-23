import React, { useState } from 'react';
import { ChipToggle, ControlGroup, LabInstrument, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../figures/parts.jsx';
import { quantize, referenceVolts } from './gpio-model.js';
import './emb-labs.css';

function PinCircuit({ pressed, pullUp }) {
  const flowing = pressed && pullUp;
  const level = pressed ? '0' : pullUp ? '1' : '?';
  const pinTone = level === '?' ? tone.fault : tone.store;
  return <Drawing height={264} maxWidth={360} label={level === '?' ? 'Nothing sets the voltage of the pin, so it may read 0 or 1.'
    : `The pin reads ${level}. ${flowing ? '0.33 milliamps flow through the resistor and the switch to ground.' : 'No current flows.'}`}>
    {width => {
      const x = width / 2 - 34;
      const live = flowing ? tone.signal : c.axis;
      return <>
        <Label x={x} y={18} size={13}>3.3 V supply</Label>
        {pullUp ? <>
          <Wire d={`M${x} 26V44M${x} 92V128`} tone={live} width={flowing ? 3 : 2} />
          <rect x={x - 11} y="44" width="22" height="48" rx="2" fill={c.plot} stroke={live} strokeWidth="2.2" />
          <Label x={x - 20} y={73} anchor="end" size={13} tone={c.muted}>10 kΩ</Label>
        </> : <Label x={x} y={76} size={13} tone={tone.fault}>no pull-up</Label>}
        <Wire d={`M${x} 128H${x + 74}`} />
        <circle cx={x} cy="128" r="4" fill={live} />
        <rect x={x + 74} y="108" width="40" height="40" rx="5" fill={pinTone} fillOpacity=".2" stroke={pinTone} strokeWidth="2.2" />
        <Label x={x + 94} y={135} size={18} mono halo="none">{level}</Label>
        <Label x={x + 94} y={166} size={13}>pin</Label>
        <Wire d={pressed ? `M${x} 128V216` : `M${x} 128V158M${x} 192V216M${x} 192L${x + 22} 162`} tone={live} width={flowing ? 3 : 2} />
        <circle cx={x} cy="158" r="3.5" fill={live} /><circle cx={x} cy="192" r="3.5" fill={live} />
        <Label x={x - 20} y={180} anchor="end" size={13} tone={c.muted}>{pressed ? 'closed' : 'open'}</Label>
        <path d={`M${x - 15} 216h30M${x - 9} 222h18M${x - 4} 228h8`} stroke={c.axis} strokeWidth="2" />
        <Label x={x + 24} y={226} anchor="start" size={13} tone={c.muted}>0 V, ground</Label>
        {flowing && <Arrow x1={x + 22} y1={46} x2={x + 22} y2={104} color={tone.signal} width={3} />}
        {flowing && <Label x={x + 32} y={74} anchor="start" size={13} tone={tone.signal}>0.33 mA</Label>}
        <Label x={width / 2} y={254} size={13} tone={level === '?' ? tone.fault : c.ink}>
          {level === '?' ? 'nothing sets the voltage' : level === '1' ? 'the resistor holds the pin at 3.3 V' : 'the switch holds the pin at 0 V'}</Label>
      </>;
    }}
  </Drawing>;
}

function ConverterPlot({ volts, bits, reading }) {
  const steps = 2 ** bits - 1;
  return <Axes fitContainer height={264} label={`${volts.toFixed(2)} volts becomes code ${reading.code}, which stands for ${reading.reconstructedVolts.toFixed(3)} volts.`}
    xLabel="Input voltage (V)" yUnit="Voltage the code stands for (V)" xDomain={[0, referenceVolts]} yDomain={[0, referenceVolts]}
    xTicks={[0, 1, 2, 3]} yTicks={[0, 1, 2, 3]}>
    {(x, y) => {
      const stair = Array.from({ length: steps }, (_, index) => `H${x((index + 1) * reading.stepVolts).toFixed(2)}V${y((index + 1) * reading.stepVolts).toFixed(2)}`).join('');
      return <g>
        <line x1={x(0)} y1={y(0)} x2={x(referenceVolts)} y2={y(referenceVolts)} stroke={c.muted} strokeWidth="1.6" strokeDasharray="5 4" />
        <path d={`M${x(0)} ${y(0)}${stair}`} fill="none" stroke={tone.hardware} strokeWidth="2.4" />
        <line x1={x(volts)} x2={x(volts)} y1={y(0)} y2={y(volts)} stroke={tone.signal} strokeWidth="1.8" strokeDasharray="2 4" />
        <line x1={x(volts)} x2={x(volts)} y1={y(volts)} y2={y(reading.reconstructedVolts)} stroke={tone.fault} strokeWidth="6" />
        <circle cx={x(volts)} cy={y(volts)} r="5" fill={tone.signal} stroke={c.plot} strokeWidth="1.6" />
        <circle cx={x(volts)} cy={y(reading.reconstructedVolts)} r="5" fill={tone.store} stroke={c.plot} strokeWidth="1.6" />
        <Label x={Math.max(x(volts) - 10, x(0) + 62)} y={Math.max(y(volts) - 14, y(referenceVolts) + 14)} anchor="end" size={13} tone={tone.store}>{'code ' + reading.code}</Label>
      </g>;
    }}
  </Axes>;
}

export default function PinLab() {
  const [pressed, setPressed] = useState(false);
  const [pullUp, setPullUp] = useState(true);
  const [volts, setVolts] = useState(1.65);
  const [bits, setBits] = useState(3);
  const reading = quantize(volts, bits);
  const millivolts = value => (1000 * value).toFixed(Math.abs(value) < 0.01 ? 2 : 0) + ' mV';
  return (
    <LabInstrument className="system-lab emb-lab">
      <StagePair>
        <PlotStage formula="digital input: 0 or 1" status={pressed || pullUp ? 'Level is set' : 'Pin drifts'} tone={pressed || pullUp ? 'success' : 'danger'}>
          <PinCircuit pressed={pressed} pullUp={pullUp} />
        </PlotStage>
        <PlotStage formula="converter: voltage to number" status={`${2 ** bits} codes`}>
          <ConverterPlot volts={volts} bits={bits} reading={reading} />
        </PlotStage>
      </StagePair>
      <Legend items={[['Current or input voltage', tone.signal, 'band'], ['Converter steps', tone.hardware], ['Value read', tone.store, 'dot'], ['Undefined level or error', tone.fault, 'band']]} />
      <ControlGroup title="Switch on the digital pin">
        <ChipToggle label="Press the switch" checked={pressed} onChange={setPressed} />
        <ChipToggle label="Fit the pull-up resistor" checked={pullUp} onChange={setPullUp} />
      </ControlGroup>
      <ControlGroup title="Analogue-to-digital converter">
        <Slider name="Input voltage" value={volts} min={0} max={3.3} step={0.01} format={value => value.toFixed(2) + ' V'} onChange={setVolts} />
        <Slider name="Converter bits" value={bits} min={3} max={12} format={value => value + ' bits'} onChange={setBits} />
      </ControlGroup>
      <div aria-live="polite">
        <Metrics items={[
          ['Pin reads', pressed ? '0' : pullUp ? '1' : '0 or 1, by chance'],
          ['Converter code', reading.code],
          ['One step', millivolts(reading.stepVolts)],
          ['Reading minus input', millivolts(Math.min(0, reading.errorVolts) || 0)],
        ]} />
      </div>
      <p className="lab-caption">The code is the input divided by one step, rounded down. The first code stands for 0 V and the last for 3.3 V, so there is one step fewer than there are codes.</p>
    </LabInstrument>
  );
}
