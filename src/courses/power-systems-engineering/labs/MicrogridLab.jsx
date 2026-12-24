import React, { useState } from 'react';
import { microgridCase, station } from './steady-state.js';
import { Arrow, Battery, Blade, Busbar, c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, headFor, Lab, Mark, Metrics, Note, PlotStage, Pylon, samples, signed, Slider, SolarPanel, StagePair, tone, Wire, Workshop } from './LabParts.jsx';

const plain = {
  'No local voltage/frequency reference': 'Nothing here sets the voltage and frequency.',
  'Surplus active output requires curtailment': 'The solar inverter makes more than the load uses. It must be turned down.',
  'Active pickup exceeds local limit': `The battery would have to supply more than its limit of ${station.localPickupLimitKw} kW.`,
  'Local reactive capability is insufficient': 'The solar inverter has too little room left for the reactive demand.',
};

function Site({ connected, localReference, loadKw, inverterKw, result }) {
  const working = connected || result.problems.length === 0;
  const flow = (x1, x2, y, kw, color) => Math.abs(kw) > 0.5 && <Arrow x1={kw > 0 ? x1 : x2} x2={kw > 0 ? x2 : x1} y1={y} y2={y} color={color} width={1.6 + Math.abs(kw) / 24} head={headFor(1.6 + Math.abs(kw) / 24)} />;
  return <Drawing height={262} maxWidth={440} label={connected ? `Connected to the utility, which supplies ${result.importKw} kilowatts.` : working ? `Running alone. The battery supplies ${result.pickupKw} kilowatts.` : 'Disconnected, and not able to run alone.'}>
    {width => {
      const right = width - 40;
      const bus = width < 300 ? 102 : 128;
      const [near, far] = [bus - 50, bus - 24];
      return <>
        <Pylon x={28} y={150} h={76} /><Wire d={`M42 96H${near}M${far} 96H${bus}`} tone={c.ink} width={2.6} /><Blade x1={near} x2={far} y={96} open={!connected} /><Mark x={28} y={170}>utility</Mark>
        {connected && flow(46, bus - 8, 118, result.importKw, tone.active)}<Mark x={bus - 38} y={142}>{connected ? `${signed(result.importKw)} kW` : 'open'}</Mark>
        <Busbar x={bus} y1={32} y2={226} tone={working ? c.ink : tone.fault} />
        <Wire d={`M${bus} 56H${right - 26}M${bus} 134H${right - 26}M${bus} 208H${right - 18}`} tone={c.ink} width={2.4} />
        <SolarPanel x={right} y={50} length={54} tilt={22} tone={tone.active} />{flow(right - 34, bus + 10, 70, inverterKw, tone.active)}<Mark x={(bus + right) / 2 - 8} y={44}>{`solar ${inverterKw} kW`}</Mark>
        <Workshop x={right} y={146} w={54} tone={working ? tone.voltage : tone.fault} />{working && flow(bus + 10, right - 34, 148, loadKw, tone.fault)}<Mark x={(bus + right) / 2 - 8} y={122}>{`load ${loadKw} kW`}</Mark>
        <Battery x={right} y={208} w={32} h={44} tone={localReference ? tone.active : tone.world} level={0.6} />{!connected && working && flow(right - 26, bus + 10, 224, result.pickupKw, tone.active)}
        <Mark x={(bus + right) / 2 - 8} y={196}>{!localReference ? 'battery off' : connected ? 'battery ready' : working ? `battery ${result.pickupKw} kW` : 'battery'}</Mark>
        <Mark x={width / 2} y={254} color={working ? tone.active : tone.fault}>{connected ? 'the utility sets the frequency' : working ? 'the battery sets the frequency' : 'the island cannot run like this'}</Mark>
      </>;
    }}
  </Drawing>;
}

function Room({ inverterKw, result }) {
  const s = station.inverterKva;
  return <Drawing height={262} maxWidth={440} label={`At ${inverterKw} kilowatts the solar inverter can add up to ${result.availableKvar.toFixed(0)} kilovars. The station needs ${station.loadKvar}.`}>
    {width => {
      const size = Math.min(width - 84, 172);
      return <FigurePlot x={52} y={36} w={size} h={size} xDomain={[0, 66]} yDomain={[0, 66]} xTicks={[0, 30, 60]} yTicks={[0, 30, 60]} xLabel="Active (kW)" yLabel="Reactive (kvar)">{(px, py) => <>
        <path d={`M${px(0)} ${py(0)}V${py(s)}A${px(s) - px(0)} ${py(0) - py(s)} 0 0 1 ${px(s)} ${py(0)}Z`} fill={tone.active} fillOpacity=".12" />
        <Curve points={samples(p => Math.sqrt(Math.max(0, s * s - p * p)), 0, s, 160)} px={px} py={py} tone={tone.limit} width={3} />
        <path d={`M${px(0)} ${py(station.loadKvar)}H${px(66)}`} stroke={tone.reactive} strokeWidth="2.2" strokeDasharray="7 4" /><Note x={px(1.5)} y={py(station.loadKvar) + 17} anchor="start" color={tone.reactive}>needs 35</Note>
        <path d={`M${px(inverterKw)} ${py(0)}V${py(result.availableKvar)}`} stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" /><path d={`M${px(inverterKw)} ${py(0)}V${py(result.inverterKvar)}`} stroke={tone.reactive} strokeWidth="5" />
        <circle cx={px(inverterKw)} cy={py(result.inverterKvar)} r="6" fill={result.reactiveShortfallKvar > 0.05 ? tone.fault : tone.reactive} />
      </>}</FigurePlot>;
    }}
  </Drawing>;
}

export default function MicrogridLab() {
  const [connected, setConnected] = useState(true);
  const [localReference, setLocalReference] = useState(true);
  const [loadKw, setLoadKw] = useState(80);
  const [inverterKw, setInverterKw] = useState(36);
  const result = microgridCase({ connected, localReference, loadKw, inverterKw });
  const frequency = result.steadyHz === null ? 'Not set' : `${result.steadyHz.toFixed(2)} Hz`;
  return <Lab caption={`The station also needs ${station.loadKvar} kvar of reactive power. Only the solar inverter supplies it here, inside its limit of ${station.inverterKva} kVA. The battery supplies the missing active power, up to ${station.localPickupLimitKw} kW, and its frequency falls 0.01 Hz for each kilowatt.`}>
    <StagePair>
      <PlotStage formula="who supplies the station"><Site {...{ connected, localReference, loadKw, inverterKw, result }} /></PlotStage>
      <PlotStage formula="room inside the inverter"><Room {...{ inverterKw, result }} /></PlotStage>
    </StagePair>
    <ControlGroup title="Switch and battery">
      <ChipToggle label="Utility switch closed" checked={connected} onChange={setConnected} />
      <ChipToggle label="Battery can set the frequency" checked={localReference} onChange={setLocalReference} />
    </ControlGroup>
    <ControlGroup title="Power">
      <Slider name="Load" value={loadKw} min={20} max={150} format={value => `${value} kW`} onChange={setLoadKw} />
      <Slider name="Solar output" value={inverterKw} min={0} max={station.inverterKva} format={value => `${value} kW`} onChange={setInverterKw} />
    </ControlGroup>
    <Metrics items={[
      ['From the utility', connected ? `${signed(result.importKw)} kW` : '0 kW'],
      ['Battery would need', `${signed(result.pickupKw)} kW`],
      ['Reactive room', `${result.availableKvar.toFixed(1)} kvar`],
      ['Reactive power missing', connected && result.reactiveShortfallKvar > 0 ? `${result.reactiveShortfallKvar.toFixed(1)}, from utility` : `${result.reactiveShortfallKvar.toFixed(1)} kvar`],
      ['Frequency', frequency],
      [`Inside ${station.islandMinHz} to ${station.islandMaxHz}`, result.frequencyPass === null ? connected ? 'Utility sets it' : 'Cannot run' : result.frequencyPass ? 'Yes' : 'No'],
    ]} />
    {result.problems.length > 0 && <ul className="lab-caption">{result.problems.map(problem => <li key={problem}>{plain[problem]}</li>)}</ul>}
  </Lab>;
}
