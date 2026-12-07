import React, { useState } from 'react';
import { Axes, color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Choice } from './Controls.jsx';
import { amplitudeSpectrum, sampleCosine } from './models.js';

const durationS = 2;

export default function SamplingLab() {
  const [sampleRate, setSampleRate] = useState('10');
  const [toneHz, setToneHz] = useState(7);
  const rateHz = Number(sampleRate);
  const samples = sampleCosine(toneHz, rateHz, durationS);
  const trace = sampleCosine(toneHz, 200, durationS);
  const spectrum = amplitudeSpectrum(samples, rateHz);
  const peak = spectrum.reduce((max, bin) => bin.magnitudeK > max.magnitudeK ? bin : max);

  return <div className="extra-lab">
    <div className="visualization-controls">
      <Choice label="Sample rate" value={sampleRate} onChange={setSampleRate}
        options={[[ '10', '10 Hz'], ['20', '20 Hz'], ['30', '30 Hz']]} />
      <Slider name="Input tone" value={toneHz} min={0} max={15} format={value => value + ' Hz'} onChange={setToneHz} />
    </div>
    <div aria-live="polite"><Metrics items={[
      ['Input tone', toneHz + ' Hz'],
      ['Nyquist boundary', rateHz / 2 + ' Hz'],
      ['Maximum bin', peak.hz + ' Hz'],
      ['Peak amplitude', peak.magnitudeK.toFixed(2) + ' K'],
      ['Sample count', samples.length],
      ['Bin spacing', '0.5 Hz'],
    ]} /></div>
    <Axes responsive label={`Input cosine at ${toneHz} hertz and samples at ${rateHz} hertz`}
      xLabel="Time (s)" xDomain={[0, durationS]} xTicks={[0, 0.5, 1, 1.5, 2]}
      yLabel="Amplitude (K)" yDomain={[-1.25, 1.25]} yTicks={[-1, -0.5, 0, 0.5, 1]}>
      {(x, y) => <>
        <polyline points={[...trace, { seconds: 2, valueK: 1 }].map(sample =>
          `${x(sample.seconds)},${y(sample.valueK)}`).join(' ')} fill="none" stroke={color.muted} strokeWidth="1.3" />
        {samples.map(sample => <circle key={sample.seconds} cx={x(sample.seconds)} cy={y(sample.valueK)} r="3.4" fill={color.amber} />)}
      </>}
    </Axes>
    <Axes responsive label={`One-sided amplitude spectrum, peak ${peak.hz} hertz`}
      xLabel="Frequency (Hz)" xDomain={[-0.3, 15.3]} xTicks={[0, 3, 6, 9, 12, 15]}
      yLabel="Amplitude (K)" yDomain={[0, 1.2]} yTicks={[0, 0.25, 0.5, 0.75, 1]}>
      {(x, y, top, bottom) => <>
        <line x1={x(rateHz / 2)} x2={x(rateHz / 2)} y1={top} y2={bottom}
          stroke={color.amber} strokeDasharray="5 4" strokeWidth="2" />
        {spectrum.map(bin => <line key={bin.hz} x1={x(bin.hz)} x2={x(bin.hz)}
          y1={bottom} y2={y(bin.magnitudeK)} stroke={color.teal} strokeWidth="2" />)}
        <circle cx={x(peak.hz)} cy={y(peak.magnitudeK)} r="4" fill={color.teal} />
      </>}
    </Axes>
    <p className="lab-caption">The thin line is the known ideal input, the dots are acquired samples and the dashed line marks Nyquist. The two-second record has a rectangular window, zero starting phase and no filtering. The frequency axis stays fixed and bins end at Nyquist. At 0 Hz the input is a constant 1 K offset.</p>
  </div>;
}
