import React, { useState } from 'react';
import { squareStore } from './plant-models.js';
import { c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, percent, Playback, PlotStage, samples, Segmented, Slider, StagePair, tone, usePlayhead, Wire } from './LabParts.jsx';

const fullKj = 300;

function Device({ kind, level, turn }) {
  return <Drawing height={256} maxWidth={440} label={kind === 'wheel' ? `Flywheel at ${percent(level)} of full speed.` : `Capacitor at ${percent(level)} of full voltage.`}>
    {width => { const x = width / 2; return kind === 'wheel' ? <>
      <circle cx={x} cy={112} r="82" fill={tone.stored} fillOpacity=".22" stroke={tone.stored} strokeWidth="3" />{[0, 60, 120, 180, 240, 300].map(a => <path key={a} d={`M${x} 112L${x + 78 * Math.cos((a + turn) * Math.PI / 180)} ${112 + 78 * Math.sin((a + turn) * Math.PI / 180)}`} stroke={a === 0 ? tone.heat : tone.stored} strokeWidth={a === 0 ? 6 : 3} />)}<circle cx={x} cy={112} r="11" fill={c.ink} /><Mark x={x} y={222}>{`speed ${percent(level)} of full`}</Mark>
    </> : <>
      <Wire d={`M${x - 90} 112H${x - 26}M${x + 26} 112H${x + 90}`} tone={c.ink} width={3} />{[-26, 26].map(dx => <rect key={dx} x={x + dx - 5} y="40" width="10" height="144" fill={dx < 0 ? tone.heat : tone.flow} />)}{Array.from({ length: Math.round(level * 10) }, (_, k) => <g key={k}>{k % 2 === 0 && <><Mark x={x - 44} y={58 + k * 13.6}>+</Mark><Mark x={x + 44} y={58 + k * 13.6}>−</Mark></>}<path d={`M${x - 19} ${54 + k * 13.6}H${x + 19}`} stroke={tone.stored} strokeWidth="2.4" /></g>)}<Mark x={x} y={222}>{`voltage ${percent(level)} of full`}</Mark>
    </>; }}
  </Drawing>;
}

function Left({ kind, level, stopFraction }) {
  const energy = value => value * value / 100;
  return <Drawing height={256} maxWidth={440} label={`Energy left against ${kind === 'wheel' ? 'speed' : 'voltage'}. At ${percent(level)} there is ${percent(level * level)} left.`}>
    {width => <FigurePlot x={52} y={34} w={width - 70} h={166} xDomain={[0, 100]} yDomain={[0, 100]} xTicks={[[0, '0%'], [50, '50%'], [100, '100%']]} yTicks={[[0, '0%'], [50, '50%'], [100, '100%']]} xLabel={kind === 'wheel' ? 'Speed' : 'Voltage'} yLabel="Energy left">{(px, py) => <>
      <path d={'M' + samples(energy, stopFraction * 100, 100, 40).map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + `V${py(energy(stopFraction * 100))}H${px(stopFraction * 100)}Z`} fill={tone.electric} fillOpacity=".3" /><Curve points={samples(energy, 0, 100)} px={px} py={py} tone={tone.stored} width={3} /><path d={`M${px(stopFraction * 100)} ${py(0)}V${py(100)}`} stroke={tone.lost} strokeWidth="2.2" strokeDasharray="6 4" /><Mark x={px(stopFraction * 100) + (stopFraction > 0.4 ? -6 : 6)} y={py(90)} anchor={stopFraction > 0.4 ? 'end' : 'start'} color={tone.lost}>stop here</Mark><circle cx={px(level * 100)} cy={py(energy(level * 100))} r="6.5" fill={tone.stored} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function FastStoreLab() {
  const [kind, setKind] = useState('wheel');
  const [stopFraction, setStop] = useState(0.5);
  const [pulseKw, setPower] = useState(3.5);
  const pulseSeconds = 60;
  const result = squareStore({ fullKj, stopFraction, pulseKw, pulseSeconds });
  const seconds = Math.min(pulseSeconds, result.seconds);
  const time = usePlayhead({ duration: seconds, rate: 10, step: 5, initial: 0 });
  const level = Math.sqrt(Math.max(stopFraction ** 2, 1 - pulseKw * time.time / fullKj));
  // Angle turned while speed falls with the square root of the energy left.
  const turn = 90 * Array.from({ length: 40 }, (_, k) => Math.sqrt(Math.max(0, 1 - pulseKw * time.time * (k + 0.5) / 40 / fullKj))).reduce((a, b) => a + b, 0) / 40 * time.time / 5;
  return <Lab caption={`Both devices hold 300 kJ when full, which is about 0.08 kWh. ${kind === 'wheel' ? 'The energy of a wheel grows with the square of its speed.' : 'The energy of a capacitor grows with the square of its voltage.'} The job is a pulse of one minute. The playback runs ten times faster than real life, and the wheel is slowed down so that you can see it.`}>
    <StagePair>
      <PlotStage formula={kind === 'wheel' ? 'flywheel' : 'capacitor'}><Device {...{ kind, level, turn }} /></PlotStage>
      <PlotStage formula="what is left"><Left {...{ kind, level, stopFraction }} /></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 5 seconds" readout={`${count(time.time)} s`} />
    <Legend items={[['Energy left', tone.stored], ['Usable part', tone.electric], ['Stop limit', tone.lost]]} />
    <ControlGroup title="Device and pulse">
      <Segmented label="Device" value={kind} onChange={setKind} options={[['wheel', 'Flywheel'], ['capacitor', 'Capacitor']]} />
      <Slider name={kind === 'wheel' ? 'Lowest speed' : 'Lowest voltage'} value={stopFraction} min={0} max={0.9} step={0.1} format={value => `${percent(value)} of full`} onChange={setStop} />
      <Slider name="Pulse power" value={pulseKw} min={1} max={10} step={0.5} format={value => `${count(value, 1)} kW`} onChange={setPower} />
    </ControlGroup>
    <Metrics items={[['Usable energy', `${count(result.usableKj)} kJ`], ['Pulse needs', `${count(result.neededKj)} kJ`], ['Can hold this power for', `${count(result.seconds)} s`], ['Covers one minute', result.enough ? 'Yes' : 'No']]} />
  </Lab>;
}
