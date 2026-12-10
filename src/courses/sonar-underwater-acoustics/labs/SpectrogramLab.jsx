import React, { useMemo, useState } from 'react';
import { Axes, Colorbar, Legend, Metrics, Raster, Slider, color, fixed, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Line, Select, units } from './LabControls.jsx';
import { dopplerRecord, hydrophoneRecord, spectrogram, SPECTROGRAM_RATE, SPECTROGRAM_SECONDS, tonalSnr } from './models.js';

const palette = [[12, 24, 48], [32, 76, 112], [96, 132, 126], [186, 178, 108], [248, 231, 116]];
const scenes = [
  ['harbour', 'Harbour tones and burst'], ['marine-life', 'Marine-life listening'], ['doppler-passive', 'Passing vessel (one-way Doppler)'],
  ['doppler-active', 'Active echo (two-way Doppler)'],
];
const fftSizes = [64, 128, 256, 512, 1024];
const width = 120;
const height = 72;
const duration = SPECTROGRAM_SECONDS;

export default function SpectrogramLab({ initialScene = 'harbour' }) {
  const [scene, setScene] = useState(initialScene);
  const [windowIndex, setWindowIndex] = useState(initialScene === 'doppler-passive' ? 4 : 3);
  const [noiseRms, setNoiseRms] = useState(0.3);
  const [low, setLow] = useState(20);
  const [high, setHigh] = useState(850);
  const [activeCarrier, setActiveCarrier] = useState(100);
  const [passiveCarrier, setPassiveCarrier] = useState(750);
  const [closingSpeed, setClosingSpeed] = useState(3);
  const [passiveSpeed, setPassiveSpeed] = useState(8);
  const [time, setTime] = useState(1);
  const active = scene === 'doppler-active';
  const doppler = active || scene === 'doppler-passive';
  const carrier = active ? activeCarrier * 1000 : passiveCarrier;
  const speed = active ? closingSpeed : passiveSpeed;
  const scale = active ? 4 : 1;
  const fftLength = fftSizes[windowIndex] * scale;
  const record = useMemo(() => doppler
    ? dopplerRecord({ mode: active ? 'active' : 'passive', frequencyHz: carrier, speed, noiseRms })
    : { samples: hydrophoneRecord({ scene, noiseRms }), sampleRate: SPECTROGRAM_RATE, mixer: 0 },
  [active, doppler, carrier, speed, noiseRms, scene]);
  const analysis = useMemo(() => spectrogram(record.samples, { fftLength, sampleRate: record.sampleRate }), [record, fftLength]);
  const { frames, binSpacing, frameDuration } = analysis;
  const bandHalf = doppler ? Math.ceil(Math.max(3 * binSpacing, Math.abs(record.observation(0).shift) * 1.25 + binSpacing)) : 0;
  const minFreq = doppler ? Math.max(record.mixer, carrier - bandHalf) : 0;
  const maxFreq = doppler ? carrier + bandHalf : 1000;
  const frameAt = seconds => frames.reduce((best, frame) => Math.abs(frame.time - seconds) < Math.abs(best.time - seconds) ? frame : best);
  const selected = frameAt(time);
  const observation = record.observation?.(selected.time);
  const peakContrast = doppler ? null : tonalSnr(analysis, 150, low, high);
  const dbMin = -28;
  const dbMax = 24;
  const spectrum = Array.from(selected.bins, (power, bin) => [record.mixer + bin * binSpacing, power])
    .filter(([frequency]) => frequency >= minFreq && frequency <= maxFreq);
  const tracks = Array.from({ length: 8 }, (_, index) => {
    const frame = frameAt((index + 0.5) * duration / 8);
    if (doppler) {
      const example = record.observation(frame.time);
      return [fixed(frame.time, 2), example.range == null ? '—' : fixed(example.range, 2),
        fixed(example.radial, 2), fixed(example.received, 2), fixed(example.shift, 2)];
    }
    const bandBins = Array.from(frame.bins, (level, bin) => ({ level, f: bin * binSpacing }))
      .filter(bin => bin.f >= low && bin.f <= high);
    const peak = bandBins.reduce((best, bin) => !best || bin.level > best.level ? bin : best, null);
    return [fixed(frame.time, 2), peak ? fixed(peak.f, 1) : 'No bin', peak ? fixed(peak.level, 1) : '—'];
  });

  return <div className="extra-lab">
    <div className="sonar-controls">
      <Select name="Recording scene" value={scene} onChange={setScene} options={scenes} />
      <Slider name="Window duration" min={0} max={fftSizes.length - 1} value={windowIndex} onChange={setWindowIndex}
        format={index => fixed(1000 * fftSizes[index] / SPECTROGRAM_RATE, 0) + ' ms'} />
      <Slider name="Relative noise amplitude" min={0} max={1} step={0.05} value={noiseRms} onChange={setNoiseRms} />
      <Slider name="Spectrum slice time" min={0} max={duration} step={0.1} value={time} onChange={setTime} format={units('s')} />
      {doppler ? <>
        {active
          ? <Slider name="Active carrier frequency" min={20} max={200} step={10} value={activeCarrier} onChange={setActiveCarrier} format={units('kHz')} />
          : <Slider name="Passive emitted tone" min={100} max={800} step={50} value={passiveCarrier} onChange={setPassiveCarrier} format={units('Hz')} />}
        {active
          ? <Slider name="Closing radial speed" min={-10} max={10} step={0.5}
            value={closingSpeed} onChange={setClosingSpeed} format={units('m/s')} />
          : <Slider name="Vessel speed along track" min={0} max={10} step={0.5}
            value={passiveSpeed} onChange={setPassiveSpeed} format={units('m/s')} />}
      </> : <>
        <Slider name="Lower band edge" min={0} max={Math.min(800, high - 20)} step={10} value={low} onChange={setLow} format={units('Hz')} />
        <Slider name="Upper band edge" min={low + 20} max={1000} step={10} value={high} onChange={setHigh} format={units('Hz')} />
      </>}
    </div>
    <Raster width={width} height={height} label="Spectrogram with time across and higher frequencies towards the top"
      draw={(col, row) => {
        const frame = frames[Math.round(col * (frames.length - 1) / (width - 1))];
        const frequency = maxFreq - row * (maxFreq - minFreq) / (height - 1);
        const bin = Math.round((frequency - record.mixer) / binSpacing);
        const db = !doppler && (frequency < low || frequency > high) ? dbMin : frame.bins[bin] ?? dbMin;
        return interpolatePalette(palette, (db - dbMin) / (dbMax - dbMin));
      }}>
      <figcaption className="sonar-raster-labels">
        <span>{fixed(frames[0].time, 2)}–{fixed(frames.at(-1).time, 2)} s →</span>
        <span>{minFreq}–{maxFreq} Hz ↑</span>
      </figcaption>
    </Raster>
    <Colorbar palette={palette} labels={['−28 dB', 'Relative bin power', '+24 dB']} />
    <Axes responsive label="Frequency spectrum nearest the selected time"
      xLabel="Frequency (Hz)" yLabel="Relative bin power (dB)" xDomain={[minFreq, maxFreq]} yDomain={[-48, 40]}
      xTicks={[minFreq, Math.round((minFreq + maxFreq) / 2), maxFreq]} yTicks={[-40, -20, 0, 20, 40]}>
      {(x, y, top, bottom) => <>
        <Line rows={spectrum.map(([f, power]) => [f, Math.max(-48, Math.min(40, power))])} x={x} y={y} stroke={color.lime} />
        {doppler ? <>
          <line x1={x(carrier)} x2={x(carrier)} y1={top} y2={bottom} stroke={color.muted} strokeDasharray="4 3" />
          <line x1={x(observation.received)} x2={x(observation.received)} y1={top} y2={bottom} stroke={color.amber} strokeDasharray="2 3" />
        </> : [low, high].map(edge => <line key={edge} x1={x(edge)} x2={x(edge)} y1={top} y2={bottom}
          stroke={color.amber} strokeDasharray="2 3" />)}
      </>}
    </Axes>
    <Legend items={doppler
      ? [[ 'Measured spectrum (solid)', color.lime ], [ 'Carrier (dashed)', color.muted ], [ 'Predicted received frequency (dotted)', color.amber ]]
      : [[ 'Unmasked spectrum (solid)', color.lime ], [ 'Displayed band edges (dotted)', color.amber ]]} />
    <Metrics items={[
      ['Bin spacing', fixed(binSpacing, 2) + ' Hz'],
      ['Window duration', fixed(frameDuration * 1000, 0) + ' ms'],
      ['Plotted slice centre', fixed(selected.time, 3) + ' s'],
      ...(doppler ? [
        ['Predicted Doppler shift', fixed(observation.shift, 2) + ' Hz'],
        ['Predicted received frequency', fixed(observation.received, 2) + ' Hz'],
        ['Radial motion', Math.abs(observation.radial) < 1e-9 ? 'Stationary' : observation.radial > 0 ? 'Closing' : 'Opening'],
      ] : [['150 Hz peak contrast', peakContrast == null ? 'Tone outside resolved band' : fixed(peakContrast, 1) + ' dB above typical bin']]),
    ]} />
    <DataTable title={doppler ? 'Inspect predicted Doppler track' : 'Inspect peak bins by time'}
      columns={doppler ? ['Time (s)', 'Range (m)', 'Closing speed (m/s)', 'Received (Hz)', 'Shift (Hz)']
        : ['Time (s)', 'Peak bin (Hz)', 'Relative power (dB)']} rows={tracks} />
    <p className="lab-caption">The record is synthetic, with a Hann window, half-window overlap and seeded noise. {doppler
      ? 'Sound speed 1500 m/s. The active return uses a mixed-down carrier for sampling. The passive crossing passes 6 m from the receiver. A predicted shift below the bin spacing can be hard to see.'
      : 'Sample rate is 4000 samples/s. The displayed band masks bins in the image. Peak contrast is a relative statistic, without absolute pressure calibration.'}</p>
  </div>;
}
