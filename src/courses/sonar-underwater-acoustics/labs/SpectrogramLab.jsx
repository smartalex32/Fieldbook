import React, { useCallback, useMemo, useState } from 'react';
import { c, Colorbar, ControlGroup, Curve, Drawing, FigurePlot, Guide, interpolatePalette, inUnit, Key, Lab, Legend, Metrics, PlotStage, Raster, Select, show, signed, Slider, StagePair, tone } from './LabParts.jsx';
import { dopplerRecord, hydrophoneRecord, spectrogram, SPECTROGRAM_RATE, SPECTROGRAM_SECONDS, tonalSnr } from './models.js';

const palette = [[12, 24, 48], [32, 76, 112], [96, 132, 126], [186, 178, 108], [248, 231, 116]];
const scenes = [['harbour', 'Harbour: two steady tones and a burst'], ['marine-life', 'Bay: rising calls and a faint tone'], ['doppler-passive', 'Boat passing the hydrophone'], ['doppler-active', 'Echo from a moving target']];
const windows = [64, 128, 256, 512, 1024];
const [columns, rowCount] = [120, 72];
const [weakest, strongest] = [-28, 24];

/** Line over the picture, placed by its share of the width or height. */
const Across = ({ d, dash }) => <path d={d} fill="none" stroke="white" strokeWidth="1.6" strokeDasharray={dash} vectorEffect="non-scaling-stroke" />;

export default function SpectrogramLab({ initialScene = 'harbour' }) {
  const [scene, setScene] = useState(initialScene);
  const [windowIndex, setWindowIndex] = useState(3);
  const [noiseRms, setNoiseRms] = useState(0.3);
  const [low, setLow] = useState(20);
  const [high, setHigh] = useState(850);
  const [closingSpeed, setClosingSpeed] = useState(3);
  const [passiveSpeed, setPassiveSpeed] = useState(8);
  const [time, setTime] = useState(1);
  const active = scene === 'doppler-active';
  const doppler = active || scene === 'doppler-passive';
  const carrier = active ? 100000 : 750;
  const speed = active ? closingSpeed : passiveSpeed;
  const fftLength = windows[windowIndex] * (active ? 4 : 1);
  const record = useMemo(() => doppler
    ? dopplerRecord({ mode: active ? 'active' : 'passive', frequencyHz: carrier, speed, noiseRms })
    : { samples: hydrophoneRecord({ scene, noiseRms }), sampleRate: SPECTROGRAM_RATE, mixer: 0 }, [active, doppler, carrier, speed, noiseRms, scene]);
  const analysis = useMemo(() => spectrogram(record.samples, { fftLength, sampleRate: record.sampleRate }), [record, fftLength]);
  const { frames, binSpacing, frameDuration } = analysis;
  const half = active ? 1600 : 60;
  const [bottom, top] = doppler ? [carrier - half, carrier + half] : [0, 1000];
  const frameAt = seconds => frames[Math.max(0, Math.min(frames.length - 1, Math.round((seconds - frames[0].time) / (frames[1].time - frames[0].time))))];
  const selected = frameAt(time);
  const seen = record.observation?.(selected.time);
  const draw = useCallback((col, row) => {
    const frame = frames[Math.max(0, Math.min(frames.length - 1, Math.round(((col + 0.5) / columns * SPECTROGRAM_SECONDS - frames[0].time) / (frames[1].time - frames[0].time))))];
    const frequency = top - (row + 0.5) * (top - bottom) / rowCount;
    if (!doppler && (frequency < low || frequency > high)) return palette[0];
    // A picture row can cover several bins, so it shows the strongest one.
    const reach = Math.max(0, ((top - bottom) / rowCount / binSpacing - 1) / 2);
    const centre = (frequency - record.mixer) / binSpacing;
    const level = Math.max(weakest, ...frame.bins.subarray(Math.max(0, Math.round(centre - reach)), Math.round(centre + reach) + 1));
    return interpolatePalette(palette, Math.max(0, Math.min(1, (level - weakest) / (strongest - weakest))));
  }, [frames, top, bottom, doppler, low, high, record, binSpacing]);
  const contrast = doppler ? null : tonalSnr(analysis, 150, low, high);
  const spectrum = Array.from(selected.bins, (level, bin) => [record.mixer + bin * binSpacing, Math.max(-40, Math.min(40, level))]).filter(([frequency]) => frequency >= bottom && frequency <= top);
  const name = frequency => active ? show(frequency / 1000, 1) : show(frequency, 0);
  const height = frequency => 100 * (top - frequency) / (top - bottom);
  const strip = { display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 10px', fontSize: 14, fontWeight: 600 };
  return <Lab caption={doppler
    ? `The dashed line in both pictures is the ${active ? 'frequency that was sent' : 'pitch of the engine itself'}. The sound is made up on the computer. ${active ? 'The target keeps one speed for all four seconds.' : 'The boat passes 6 m from the hydrophone at 2 s.'}`
    : 'Time runs across, higher pitch is further up and a stronger colour means more power. The dashed lines are the edges of the band you keep. The sound is made up on the computer and has no absolute level.'}>
    <StagePair>
      <PlotStage formula="Which pitch, and when">
        <div style={strip}><span>{`${name(top)} ${active ? 'kHz' : 'Hz'} at the top`}</span><span>{`${name(bottom)} at the bottom`}</span></div>
        <Raster width={columns} height={rowCount} label={`Spectrogram from ${name(bottom)} to ${name(top)} ${active ? 'kilohertz' : 'hertz'} over four seconds.`} draw={draw}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><Across d={`M${25 * time} 0V100`} />{doppler ? <Across d={`M0 ${height(carrier)}H100`} dash="6 5" /> : [low, high].map(edge => <Across key={edge} d={`M0 ${height(edge)}H100`} dash="6 5" />)}</svg>
        </Raster>
        <div style={strip}>{[0, 1, 2, 3, 4].map(second => <span key={second}>{second === 4 ? '4 s' : second}</span>)}</div>
        <Key><Colorbar palette={palette} labels={['weak', 'strong']} /></Key>
      </PlotStage>
      <PlotStage formula="One moment" status={`at ${show(selected.time, 2, 's')}`}><Drawing height={300} maxWidth={440} label={`Power at each frequency at ${show(selected.time, 2)} seconds. The bins are ${show(binSpacing, 1)} hertz apart.`}>{width => <FigurePlot x={50} y={32} w={width - 74} h={214} xDomain={[bottom, top]} yDomain={[-40, 40]} xTicks={[bottom, (bottom + top) / 2, top].map(f => [f, name(f)])} yTicks={[-40, 0, 40]} xLabel={active ? 'Frequency (kHz)' : 'Frequency (Hz)'} yLabel="Relative power (dB)">{(px, py) => <>
        {doppler ? <><Guide d={`M${px(carrier)} ${py(-40)}V${py(40)}`} color={c.ink} /><Guide d={`M${px(seen.received)} ${py(-40)}V${py(40)}`} color={tone.derived} dash="2 4" width={2.6} /></>
          : [low, high].map(edge => <Guide key={edge} d={`M${px(edge)} ${py(-40)}V${py(40)}`} color={tone.limit} width={2} />)}
        {spectrum.length > 1 && <Curve points={spectrum} px={px} py={py} tone={tone.echo} width={2} />}</>}</FigurePlot>}</Drawing><Key><Legend items={doppler ? [['record', tone.echo], ['sent, dashed', c.ink], ['expected, dotted', tone.derived]] : [['record', tone.echo], ['band edges, dashed', tone.limit]]} /></Key></PlotStage>
    </StagePair>
    <Select name="Recording" value={scene} onChange={setScene} options={scenes} />
    <ControlGroup title="Analysis"><Slider name="Window length" min={0} max={windows.length - 1} value={windowIndex} onChange={setWindowIndex} format={index => show(1000 * windows[index] / SPECTROGRAM_RATE, 0, 'ms')} />
      <Slider name="Moment to inspect" min={0} max={SPECTROGRAM_SECONDS} step={0.1} value={time} onChange={setTime} format={inUnit('s', 1)} /></ControlGroup>
    <ControlGroup title="Sound"><Slider name="Noise" min={0} max={1} step={0.05} value={noiseRms} onChange={setNoiseRms} format={value => show(100 * value, 0, '%')} />
      {active && <Slider name="Speed towards the sonar" min={-10} max={10} step={0.5} value={closingSpeed} onChange={setClosingSpeed} format={value => signed(value, 1, 'm/s')} />}
      {scene === 'doppler-passive' && <Slider name="Speed of the boat" min={0} max={10} step={0.5} value={passiveSpeed} onChange={setPassiveSpeed} format={inUnit('m/s', 1)} />}</ControlGroup>
    {!doppler && <ControlGroup title="Band to keep"><Slider name="Lower edge" min={0} max={Math.min(800, high - 20)} step={10} value={low} onChange={setLow} format={inUnit('Hz')} />
      <Slider name="Upper edge" min={low + 20} max={1000} step={10} value={high} onChange={setHigh} format={inUnit('Hz')} /></ControlGroup>}
    <Metrics items={[['Finest step in pitch', show(binSpacing, 1, 'Hz')], ['Shortest moment it can show', show(frameDuration * 1000, 0, 'ms')],
      ...(doppler ? [['Expected shift', signed(seen.shift, 1, 'Hz')], ['Motion along the path', Math.abs(seen.radial) < 1e-9 ? 'none' : `${show(Math.abs(seen.radial), 1, 'm/s')} ${seen.radial > 0 ? 'closing' : 'opening'}`]]
        : [['150 Hz tone above the rest', contrast === null ? 'outside the band' : show(contrast, 1, 'dB')]])]} />
  </Lab>;
}
