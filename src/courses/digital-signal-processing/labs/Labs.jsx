import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { convolutionExample, cosine, decimationExample, realAlias, recursiveStep, sampleRate, vibrationCase, windowSpectrum } from './models.js';

function Curve({ points, x, y, tone, dashed = false }) {
  return <polyline
    points={points.map(([time, value]) => x(time) + ',' + y(value)).join(' ')}
    fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={dashed ? '6 4' : undefined}
  />;
}

function Stems({ points, x, y, tone }) {
  return points.map(([index, value]) => <g key={index}>
    <line x1={x(index)} x2={x(index)} y1={y(0)} y2={y(value)} stroke={tone} strokeWidth="2" />
    <circle cx={x(index)} cy={y(value)} r="4" fill={tone} />
  </g>);
}

export function AliasingLab() {
  const [frequency, setFrequency] = useState(25);
  const alias = realAlias(frequency, sampleRate);
  const source = Array.from({ length: 401 }, (_, i) => [i / 4, cosine(frequency, i / 4000)]);
  const candidate = source.map(([ms]) => [ms, cosine(alias, ms / 1000)]);
  const samples = Array.from({ length: 9 }, (_, n) => {
    const time = n / sampleRate;
    return [1000 * time, cosine(frequency, time)];
  });

  return <div className="extra-lab">
    <Slider name="Source frequency" value={frequency} min={0} max={120} format={value => value + ' Hz'} onChange={setFrequency} />
    <Metrics items={ [['Sample rate', '80 Hz'], ['Nyquist frequency', '40 Hz'], ['Apparent frequency', alias + ' Hz']] } />
    <Axes square label={frequency + ' Hz and ' + alias + ' Hz cosine waves through the same sample values'}
      xLabel="Time (ms)" yLabel="Amplitude" xTicks={[0, 25, 50, 75, 100]} yTicks={[-1, 0, 1]}
      xDomain={[0, 100]} yDomain={[-1.15, 1.15]}>
      {(x, y) => <>
        <Curve points={source} x={x} y={y} tone={color.lime} />
        <Curve points={candidate} x={x} y={y} tone={color.teal} dashed />
        {samples.map(([time, value]) => <circle key={time} cx={x(time)} cy={y(value)} r="4" fill="var(--text)" />)}
      </>}
    </Axes>
    <Legend items={ [['Source', color.lime], ['Apparent tone (dashed)', color.teal], ['Samples', 'var(--text)']] } />
    <p className="lab-caption">Both curves are unit-amplitude, zero-phase cosines. The model samples at exact clock times with infinite amplitude precision. The curves between the dots show the candidate inputs.</p>
  </div>;
}

export function ConvolutionLab() {
  const [index, setIndex] = useState(0);
  const { input, contribution, output } = convolutionExample(index);
  const asPoints = values => values.map((value, n) => [n, value]);

  return <div className="extra-lab">
    <Slider name="Selected input index" value={index} min={0} max={2} format={value => value + ' samples'} onChange={setIndex} />
    <Metrics items={ [['Selected acceleration', input + ' m/s²'], ['Full output length', output.length + ' samples']] } />
    <Axes square label={'Shifted response to input sample ' + index + ' beside the full convolution'}
      xLabel="Output index (samples)" yLabel="Acceleration (m/s²)" xTicks={[0, 1, 2, 3]} yTicks={[-0.5, 0, 0.5, 1]}
      xDomain={[-0.4, 3.4]} yDomain={[-0.7, 1.2]}>
      {(x, y) => <>
        <Stems points={asPoints(contribution)} x={n => x(n - 0.08)} y={y} tone={color.lime} />
        <Stems points={asPoints(output)} x={n => x(n + 0.08)} y={y} tone={color.teal} />
      </>}
    </Axes>
    <Legend items={ [['Selected contribution (left)', color.lime], ['Full convolution (right)', color.teal]] } />
    <p className="lab-caption">The input is [2, −1, 1] m/s² and the smoothing taps are [0.5, 0.5]. Zero extension defines the calculation outside each record. Paired stems are offset for visibility.</p>
  </div>;
}

export function SpectrumLab() {
  const [tone, setTone] = useState(10);
  const [padding, setPadding] = useState(1);
  const size = padding * sampleRate;
  const rectangular = windowSpectrum(tone, size, 'rectangular').filter(([f]) => f >= 4 && f <= 18);
  const hann = windowSpectrum(tone, size, 'hann').filter(([f]) => f >= 4 && f <= 18);
  const peak = values => Math.max(...values.map(([, amplitude]) => amplitude)).toFixed(3) + ' V';

  return <div className="extra-lab">
    <Slider name="Tone frequency" value={tone} min={8} max={14} step={0.5} format={value => value + ' Hz'} onChange={setTone} />
    <Slider name="Transform size multiplier" value={padding} min={1} max={8} format={value => value + '×'} onChange={setPadding} />
    <Metrics items={ [
      ['Bin spacing', (sampleRate / size).toFixed(3) + ' Hz'],
      ['Rectangular peak bin', peak(rectangular)],
      ['Hann peak bin', peak(hann)],
    ] } />
    <Axes square label="One-sided amplitude estimates for rectangular and Hann windows, 4 to 18 hertz"
      xLabel="Frequency (Hz)" yLabel="Peak amplitude (V)" xTicks={[4, 8, 12, 16, 18]} yTicks={[0, 0.5, 1]}
      xDomain={[4, 18]} yDomain={[0, 1.12]}>
      {(x, y) => [[rectangular, color.lime], [hann, color.teal]].map(([points, tone], index) => <g key={tone}>
        <Curve points={points} x={x} y={y} tone={tone} dashed={index === 1} />
        {points.map(([frequency, amplitude]) => <circle key={frequency} cx={x(frequency)} cy={y(amplitude)} r="2.5" fill={tone} />)}
      </g>)}
    </Axes>
    <Legend items={ [['Rectangular', color.lime], ['Periodic Hann (dashed)', color.teal]] } />
    <p className="lab-caption">Each window uses the same 80 measurements at 80 Hz. The source is a single 1 V peak cosine without noise. Dots mark actual bins and the lines connect them. Amplitudes divide by the sum of the original window weights.</p>
  </div>;
}

export function RecursiveStepLab() {
  const [pole, setPole] = useState(0.75);
  const output = recursiveStep(pole, 24);
  const last = output.at(-1);
  const upper = Math.max(1.2, last * 1.1);
  const ticks = [0, Number((upper / 2).toFixed(1)), Number(upper.toFixed(1))];

  return <div className="extra-lab">
    <Slider name="Pole coefficient a" value={pole} min={0} max={1.1} step={0.01} format={value => value.toFixed(2)} onChange={setPole} />
    <Metrics items={ [
      ['Output after 24 updates', last.toFixed(2) + ' K'],
      ['Steady-state gain', pole < 1 ? (0.25 / (1 - pole)).toFixed(2) : 'Unbounded step'],
    ] } />
    <Axes square label={'Recursive response to a one-kelvin step with pole ' + pole.toFixed(2)}
      xLabel="Update count (samples)" yLabel="Temperature change (K)" xTicks={[0, 6, 12, 18, 24]} yTicks={ticks}
      xDomain={[0, 24]} yDomain={[0, Math.max(upper, ticks.at(-1))]}>
      {(x, y) => <>
        <Curve points={[[0, 0], ...output.map((value, n) => [n + 1, value])]} x={x} y={y} tone={color.lime} />
        <Curve points={[[0, 1], [24, 1]]} x={x} y={y} tone={color.teal} dashed />
      </>}
    </Axes>
    <Legend items={ [['Output', color.lime], ['Step input (dashed)', color.teal]] } />
    <p className="lab-caption">The initial output is 0 K and the input weight stays at 0.25. The plot shows 24 updates and rescales vertically as the response grows. Arithmetic is floating point without saturation.</p>
  </div>;
}

export function DecimationLab() {
  const [passes, setPasses] = useState(0);
  const { wantedAmplitude, aliasAmplitude, aliasFrequency, delayMs } = decimationExample(passes);
  const { minimumWantedGain, maximumAliasGain, unwantedAmplitude, maximumDelayMs } = vibrationCase;
  const aliasLimit = maximumAliasGain * unwantedAmplitude;

  return <div className="extra-lab">
    <Slider name="Two-tap averaging passes" value={passes} min={0} max={6} format={value => value + ' passes'} onChange={setPasses} />
    <Metrics items={ [
      ['5 Hz retained amplitude', wantedAmplitude.toFixed(3) + ' m/s²'],
      ['15 Hz alias amplitude', aliasAmplitude.toFixed(3) + ' m/s²'],
      ['Filter group delay', delayMs.toFixed(1) + ' ms'],
      ['Project limits met', [
        wantedAmplitude >= minimumWantedGain, aliasAmplitude <= aliasLimit, delayMs <= maximumDelayMs,
      ].filter(Boolean).length + ' of 3'],
    ] } />
    <Axes square label="Output amplitudes at the wanted five hertz tone and the fifteen hertz alias"
      xLabel="Output frequency (Hz)" yLabel="Peak acceleration (m/s²)" xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 0.5, 1]}
      xDomain={[0, 20]} yDomain={[0, 1.1]}>
      {(x, y) => <>
        <Stems points={[[5, wantedAmplitude]]} x={x} y={y} tone={color.lime} />
        <Stems points={[[aliasFrequency, aliasAmplitude]]} x={x} y={y} tone={color.teal} />
      </>}
    </Axes>
    <Legend items={ [['Wanted component', color.lime], ['Folded component', color.teal]] } />
    <p className="lab-caption">The input uses a 1 m/s² tone at 5 Hz and a 0.6 m/s² tone at 25 Hz, sampled at 80 Hz. The model discards the first second, then measures a coherent second at 40 Hz. The project requires at least 0.900 m/s² wanted amplitude, at most 0.060 m/s² alias amplitude and at most 25 ms filter delay.</p>
  </div>;
}
