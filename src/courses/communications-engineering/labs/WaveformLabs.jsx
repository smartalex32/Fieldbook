import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { SelectControl, Trace } from './LabControls.jsx';
import { eyeModel, waveModes, waveformBits, waveforms } from './waveform-models.js';

const modeDescriptions = {
  AM: 'The envelope changes as the message rises and falls. The carrier stays at 4 kHz.',
  FM: 'Crests bunch and spread as instantaneous frequency follows the message. Amplitude is fixed.',
  PM: 'The message changes the phase displacement. The steepest parts of the message give the largest frequency deviations.',
  ASK: 'Zero uses a quarter of the amplitude of one. The carrier frequency is the same for both.',
  FSK: 'Zero uses 3 kHz and one uses 5 kHz. Phase continues at symbol boundaries.',
  BPSK: 'The one waveform has the opposite sign from the zero waveform. Both have equal amplitude.',
};

export function WaveformsLab({ initialMode = 'AM' }) {
  const [mode, setMode] = useState(initialMode);
  const [strength, setStrength] = useState(0.5);
  const analog = mode.length === 2;
  const trace = waveforms({ mode, strength });

  return <div className="extra-lab">
    <div className="lab-controls">
      <SelectControl label="Modulation mode" value={mode} options={Object.entries(waveModes)} onChange={setMode} />
      {analog && <Slider name="Modulation strength" min={0} max={1} step={0.05} value={strength}
        format={value => Math.round(value * 100) + '%'} onChange={setStrength} />}
    </div>
    <p aria-live="polite" className="lab-caption">{modeDescriptions[mode]} {analog ? 'The reference is a 0.5 kHz message tone.' : 'The four transmitted bits are ' + waveformBits.join(', ') + ', one per millisecond.'}</p>
    <Legend items={[[ 'Carrier waveform', color.teal ], [ analog ? 'Message (dashed)' : 'Bit level (dashed)', color.amber ]]} />
    <Axes responsive label="Modulated carrier and reference versus time" xLabel="Time (ms)" yLabel="Normalised level"
      xDomain={[0, 4]} yDomain={[-2, 2]} xTicks={[0, 1, 2, 3, 4]} yTicks={[-2, -1, 0, 1, 2]}>
      {(x, y) => <>
        <Trace points={trace.map(sample => [sample.timeMs, sample.reference])} x={x} y={y} tone={color.amber} dashed />
        <Trace points={trace.map(sample => [sample.timeMs, sample.value])} x={x} y={y} tone={color.teal} />
      </>}
    </Axes>
    <p className="lab-caption">Ideal synthetic passband traces without noise or receiver filtering. The digital modes use abrupt changes for comparison. A practical transmitter also budgets the spectrum and transition shape.</p>
  </div>;
}

export function EyeLab() {
  const [rolloff, setRolloff] = useState(0.35);
  const [echoGain, setEchoGain] = useState(0);
  const [samplePhase, setSamplePhase] = useState(0);
  const { traces, lowestPositive, highestNegative, opening, worstGap } = eyeModel({ rolloff, echoGain, samplePhase });
  const level = (value) => value.toFixed(2);
  const extent = Math.ceil(Math.max(2, ...traces.flatMap(trace => trace.points.map(([, value]) => Math.abs(value)))));
  const yTicks = [-extent, -extent / 2, 0, extent / 2, extent];

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Raised-cosine roll-off" min={0} max={1} step={0.05} value={rolloff} format={level} onChange={setRolloff} />
      <Slider name="Echo gain (amplitude ratio)" min={0} max={0.9} step={0.05} value={echoGain} format={level} onChange={setEchoGain} />
      <Slider name="Sample phase" min={-0.5} max={0.5} step={0.05} value={samplePhase}
        format={value => level(value) + ' symbols'} onChange={setSamplePhase} />
    </div>
    <div aria-live="polite">
      <Metrics items={[
        ['Lowest sample for +1', level(lowestPositive)],
        ['Highest sample for −1', level(highestNegative)],
        ['Displayed trace gap', level(opening)], ['Worst-case gap, ±200 symbols', level(worstGap)],
      ]} />
    </div>
    <Legend items={[[ '+1 at centre', color.teal ], [ '−1 at centre (dashed)', color.amber ]]} />
    <Axes responsive label="Eye diagram with a sample timing marker" xLabel="Time from symbol (periods)" yLabel="Normalised level"
      xDomain={[-1, 1]} yDomain={[-extent, extent]} xTicks={[-1, -0.5, 0, 0.5, 1]} yTicks={yTicks}>
      {(x, y, top, bottom) => <>
        {traces.map((trace, index) => <Trace key={index} points={trace.points} x={x} y={y}
          tone={trace.symbol > 0 ? color.teal : color.amber} dashed={trace.symbol < 0} opacity={0.58} />)}
        <line x1={x(samplePhase)} x2={x(samplePhase)} y1={top} y2={bottom} stroke={color.muted} strokeDasharray="3 5" />
        <circle cx={x(samplePhase)} cy={y(lowestPositive)} r="4" fill={color.teal} />
        <rect x={x(samplePhase) - 3} y={y(highestNegative) - 3} width="6" height="6" fill={color.amber} />
      </>}
    </Axes>
    <p className="lab-caption">The traces cover every five-symbol pattern and keep 16 neighbouring symbols on each side. One optional echo arrives a symbol later. The separate worst-case calculation uses 200 symbols on each side, choosing their signs to close the gap as much as possible. A nonpositive gap indicates contact or overlap for the stated sequence or calculation. At zero roll-off, sinc tails decay slowly and longer streams can worsen timing errors beyond the plotted traces.</p>
  </div>;
}
