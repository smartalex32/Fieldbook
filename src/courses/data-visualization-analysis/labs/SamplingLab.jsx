import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Line, Mark, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { amplitudeSpectrum, apparentFrequency, sampleCosine } from './signal-models.js';

const durationS = 2;
const shownS = 1;
const curve = hz => Array.from({ length: 401 }, (_, index) => [index / 400, Math.cos(2 * Math.PI * hz * index / 400)]);

function WaveDrawing({ toneHz, rateHz, seenHz, showSlow }) {
  const samples = sampleCosine(toneHz, rateHz, durationS).filter(({ seconds }) => seconds <= shownS);
  return <Drawing height={206} label={`First second of a ${toneHz} hertz input with ${rateHz} samples per second. The samples also fit a ${seenHz} hertz wave.`}>
    {width => <Chart x={42} w={width - 58} h={128} xDomain={[0, shownS]} yDomain={[-1.2, 1.2]} yTicks={[-1, 0, 1]} xTicks={[0, 0.5, 1]} xTitle="time (s)" yTitle="amplitude (K)">
      {(px, py) => <><Line points={curve(toneHz)} px={px} py={py} tone={tone.reference} width={1.6} />{showSlow && <Line points={curve(seenHz)} px={px} py={py} tone={seenHz === toneHz ? tone.data : tone.stop} width={2.6} dash="7 5" />}
        {samples.map(({ seconds, valueK }) => <Mark key={seconds} x={px(seconds)} y={py(valueK)} />)}</>}
    </Chart>}
  </Drawing>;
}

function SpectrumDrawing({ spectrum, peak, toneHz, rateHz }) {
  const aliased = peak.hz !== toneHz;
  return <Drawing height={206} label={`Spectrum with its peak at ${peak.hz} hertz. The Nyquist frequency is ${rateHz / 2} hertz.`}>
    {width => <Chart x={42} w={width - 58} h={128} xDomain={[-0.4, 15.4]} yDomain={[0, 1.25]} yTicks={[0, 0.5, 1]} xTicks={[0, 5, 10, 15]} xTitle="frequency (Hz)" yTitle="amplitude (K)">
      {(px, py, box) => <><rect x={px(rateHz / 2)} y={box.top} width={box.right - px(rateHz / 2)} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".12" /><path d={`M${px(rateHz / 2)} ${box.top}V${box.bottom}`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" />
        {rateHz < 30 && <Note x={(px(rateHz / 2) + box.right) / 2} y={box.top + 16} tone={tone.limit}>{rateHz === 10 ? 'cannot be seen' : 'not seen'}</Note>}
        <path d={`M${px(toneHz)} ${py(0)}V${py(1)}`} stroke={tone.reference} strokeWidth="2" strokeDasharray="3 4" />
        {spectrum.map(({ hz, magnitudeK }) => <path key={hz} d={`M${px(hz)} ${py(0)}V${Math.min(py(magnitudeK), py(0) - 2)}`} stroke={tone.data} strokeWidth="2.6" />)}
        <Mark x={px(peak.hz)} y={py(peak.magnitudeK)} r={6} tone={aliased ? tone.stop : tone.data} /></>}
    </Chart>}
  </Drawing>;
}

export default function SamplingLab() {
  const [sampleRate, setSampleRate] = useState('10');
  const [toneHz, setToneHz] = useState(7);
  const [showSlow, setShowSlow] = useState(true);
  const rateHz = Number(sampleRate);
  const nyquistHz = rateHz / 2;
  const seenHz = apparentFrequency(toneHz, rateHz);
  const samples = sampleCosine(toneHz, rateHz, durationS);
  const spectrum = amplitudeSpectrum(samples, rateHz);
  const peak = spectrum.reduce((max, bin) => bin.magnitudeK > max.magnitudeK ? bin : max);
  const aliased = seenHz !== toneHz;
  return <Bench>
    <PlotStage formula={`${rateHz} samples per second, first second shown`} status={aliased ? 'alias' : 'true frequency'} tone={aliased ? 'danger' : 'success'}>
      <WaveDrawing toneHz={toneHz} rateHz={rateHz} seenHz={seenHz} showSlow={showSlow} />
    </PlotStage>
    <Legend items={[['Real input', tone.reference], ['Samples', tone.data, 'marker'], ...(showSlow ? [['Slowest wave through the samples', aliased ? tone.stop : tone.data, 'dashed']] : [])]} />
    <PlotStage formula="spectrum of all 2 seconds" status={`peak at ${peak.hz} Hz`} tone={aliased ? 'danger' : 'success'}>
      <SpectrumDrawing spectrum={spectrum} peak={peak} toneHz={toneHz} rateHz={rateHz} />
    </PlotStage>
    <ControlGroup title="Signal and sampling">
      <Slider name="Input tone" value={toneHz} min={0} max={15} format={value => value + ' Hz'} onChange={setToneHz} />
      <Segmented label="Sample rate" value={sampleRate} onChange={setSampleRate} options={[['10', '10 Hz'], ['20', '20 Hz'], ['30', '30 Hz']]} />
      <ChipToggle label="Show the slowest wave" checked={showSlow} onChange={setShowSlow} />
    </ControlGroup>
    <Result items={[['Input tone', toneHz + ' Hz'], ['Nyquist frequency', nyquistHz + ' Hz'], ['Peak in the spectrum', `${peak.hz} Hz, ${peak.magnitudeK.toFixed(2)} K`], ['Samples and grid', `${samples.length}, every 0.5 Hz`]]}>
      {toneHz === 0 ? 'The input is a constant offset of 1 K. It sits at 0 Hz.'
        : aliased && seenHz === 0 ? `Every sample catches the wave at the same height, so a ${toneHz} Hz tone looks like a constant.`
          : aliased ? `The tone is above the Nyquist frequency. The samples fit a ${seenHz} Hz wave just as well, and the spectrum reports ${seenHz} Hz.`
            : toneHz === nyquistHz ? 'The tone sits exactly on the Nyquist frequency. It works here because the samples hit every crest and trough. Shift them by a quarter turn and they would all read zero.'
              : 'The tone is below the Nyquist frequency, so the slowest wave through the samples is the real one.'}
    </Result>
  </Bench>;
}
