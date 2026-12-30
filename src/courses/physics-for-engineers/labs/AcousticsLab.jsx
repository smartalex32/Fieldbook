import React, { useId, useState } from 'react';
import { StagePair, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { Bench, Label, Playback, Schematic, Trace, sampleCurve, tone, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { soundAt } from './models.js';

const soundSpeed = 340;
const emittedFrequency = 500;
const sourceX = 52;
const pxPerMetre = 15.5;

const emitEvery = 0.5;
const frontSpeed = 4 * soundSpeed * pxPerMetre / (emittedFrequency * emitEvery);

/**
 * Wavefronts seen from the source: each circle left the source some time ago from where the
 * source was then. Spacing ahead and behind follows (c ∓ v)/c exactly; only the overall pace is slowed.
 */
function WaveScene({ distance, speed, levelChange, frequency, phase }) {
  const clip = 'pfe-wave-' + useId().replace(/:/g, '');
  const listenerX = sourceX + distance * pxPerMetre;
  const sourcePace = frontSpeed * speed / soundSpeed;
  const fronts = Array.from({ length: 12 }, (_, index) => {
    const age = phase + index * emitEvery;
    return { radius: frontSpeed * age, centre: sourceX - sourcePace * age, age };
  });
  const ahead = (soundSpeed - speed) / emittedFrequency;
  const behind = (soundSpeed + speed) / emittedFrequency;
  const axisY = 132;
  return <Schematic height={282}
    label={`Point source sending ${emittedFrequency} hertz sound to a listener ${distance} metres away. The source ${speed === 0 ? 'is stationary' : `moves at ${Math.abs(speed)} metres per second ${speed > 0 ? 'towards' : 'away from'} the listener`}, so successive crests are ${fixed(ahead, 2)} metres apart on the listener side and ${fixed(behind, 2)} metres apart on the other side. The listener hears ${fixed(frequency, 2)} hertz at ${fixed(levelChange, 1)} decibels relative to 4 metres.`}>
    <defs>
      <clipPath id={clip}><rect x="6" y="55" width="388" height="143" /></clipPath>
    </defs>
    <Label x={12} y={22} anchor="start" size={15}>From above</Label>
    <g clipPath={`url(#${clip})`}>
      {fronts.map(({ radius, centre, age }) => <circle key={age.toFixed(3)} cx={centre} cy={axisY} r={radius} fill="none"
        stroke={tone.blue} strokeWidth="1.8" strokeOpacity={Math.max(0.12, Math.min(0.9, 26 / Math.max(radius, 1)))} />)}
      <line x1={sourceX} x2={listenerX} y1={axisY} y2={axisY} stroke={tone.muted} strokeDasharray="3 4" />
    </g>
    <g>
      <path d={`M${sourceX - 14} ${axisY - 9}h9l11-10v38l-11-10h-9z`} fill={tone.amber} fillOpacity="0.85" stroke={tone.ink} strokeWidth="1.5" />
      <Label x={sourceX - 4} y={217} size={14.5}>source</Label>
      {speed !== 0 && <Arrow x1={sourceX - 4 - Math.sign(speed) * 14} y1={axisY - 30} x2={sourceX - 4 + Math.sign(speed) * 14} y2={axisY - 30}
        color={tone.amber} width={2.4} head={8} />}
    </g>
    <g>
      <circle cx={listenerX} cy={axisY} r="9" fill={tone.plot} stroke={tone.teal} strokeWidth="2.6" />
      <circle cx={listenerX} cy={axisY} r="3" fill={tone.teal} />
      <Label x={Math.min(listenerX, 356)} y={217} size={14.5} fill={tone.teal}>listener</Label>
      <Label x={listenerX < 162 ? listenerX + 12 : Math.min(listenerX, 346)} anchor={listenerX < 162 ? 'start' : 'middle'} y={45} size={14} fill={tone.teal} mono>{`${fixed(frequency, 2)} Hz`}</Label>
    </g>
    <line x1={sourceX} x2={listenerX} y1={239} y2={239} stroke={tone.muted} strokeWidth="1.2" />
    <line x1={sourceX} x2={sourceX} y1={233} y2={245} stroke={tone.muted} strokeWidth="1.2" />
    <line x1={listenerX} x2={listenerX} y1={233} y2={245} stroke={tone.muted} strokeWidth="1.2" />
    <Label x={(sourceX + listenerX) / 2} y={268} size={14} weight={500} fill={tone.muted} mono>{`${distance} m`}</Label>
    <Label x={388} y={22} anchor="end" size={13.5} weight={500} fill={tone.muted} mono>
      {speed === 0 ? `wavelength ${fixed(ahead, 2)} m` : `λ right ${fixed(ahead, 2)} m · left ${fixed(behind, 2)} m`}
    </Label>
  </Schematic>;
}

export default function AcousticsLab() {
  const [distance, setDistance] = useState(8);
  const [pathLoss, setPathLoss] = useState(0.10);
  const [speed, setSpeed] = useState(0);
  const result = soundAt(distance, pathLoss, speed);
  const playhead = usePlayhead({ duration: emitEvery, rate: 0.5, step: emitEvery / 5, loop: true });
  const spreading = soundAt(distance, 0, 0).levelChange;
  const shift = result.frequency - emittedFrequency;
  return <Bench
    controls={<>
      <Slider name="Listener distance" value={distance} min={4} max={20} onChange={setDistance} format={value => `${value} m`} />
      <Slider name="Extra path loss" value={pathLoss} min={0} max={0.5} step={0.01}
        onChange={setPathLoss} format={value => `${value.toFixed(2)} dB/m`} />
      <Slider name="Source speed towards listener" value={speed} min={-25} max={25} onChange={setSpeed}
        format={value => `${value} m/s`} />
    </>}
    metrics={[
      ['Level change from 4 m', `${result.levelChange.toFixed(2)} dB`],
      ['Received frequency', `${result.frequency.toFixed(2)} Hz`, speed ? 'signal' : undefined],
      ['Spreading part of the change', `${spreading.toFixed(2)} dB`],
    ]}
    takeaway="Spreading alone reduces the sound level by about 6 dB each time the distance doubles. Any extra loss along the path adds to that drop. Approach crowds the crests on the listener’s side and raises the pitch. Moving away spreads them and lowers the pitch."
    notes="A 500 Hz point source and a stationary listener, with still-air sound speed 340 m/s. The level estimate adds synthetic loss per metre to free-field spreading. Actual air absorption depends on frequency and atmospheric conditions. The reference distance is 4 m. ΔL means level change in decibels. Each ring marks every fourth crest on the distance scale. The view moves with the source and shows the moment when the listener is at the chosen distance. Playback slows the motion. Compare the wavelengths on each side. A negative speed means the source moves away from the listener. The level and pitch calculations are independent.">
    <StagePair>
      <PlotStage formula="fᵣ = fₛ · cₛ / (cₛ − vₛ)" status={speed > 0 ? `PITCH UP ${fixed(shift, 1)} Hz` : speed < 0 ? `PITCH DOWN ${fixed(-shift, 1)} Hz` : 'NO SHIFT'}
        tone={speed ? 'signal' : 'primary'}>
        <WaveScene distance={distance} speed={speed} levelChange={result.levelChange} frequency={result.frequency} phase={playhead.time} />
        <Playback playhead={playhead} readout="Every fourth crest · slowed" />
      </PlotStage>
      <PlotStage formula={<span>ΔL = −20 log₁₀(r/r<sub>ref</sub>) − α<sub>dB</sub>(r − r<sub>ref</sub>)</span>} status={`${fixed(result.levelChange, 1)} dB`}
        captionLeft="−6 dB per doubling from spreading" captionRight="Dot: listener">
        <Trace label="Sound level change with distance, relative to four metres, with and without extra path loss"
          xLabel="Distance (m)" yLabel="Level change (dB)" xRange={[4, 20]} yRange={[-25, 0]}
          xTicks={[4, 8, 12, 16, 20]} yTicks={[-25, -20, -15, -10, -5, 0]}
          lines={[
            { name: 'With extra path loss', data: sampleCurve(4, 20, metres => soundAt(metres, pathLoss, speed).levelChange), tone: tone.blue },
            { name: 'Spreading only', data: sampleCurve(4, 20, metres => soundAt(metres, 0, 0).levelChange), tone: tone.muted, pattern: 'dashed', width: 1.8 },
          ]}
          limits={[8, 16].map(value => ({ value, vertical: true, tone: tone.grid, pattern: 'dotted' }))}
          cursor={distance}
          markers={[{ at: [distance, result.levelChange], tone: tone.amber }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}
