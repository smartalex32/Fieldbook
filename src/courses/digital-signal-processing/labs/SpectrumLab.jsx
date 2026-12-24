import React, { useState } from 'react';
import { cosine, recordSpectrum, sampleRate, windowWeights } from './models.js';
import { ChipToggle } from '../../../components/lab/LabParts.jsx';
import { c, ControlGroup, Curve, Drawing, FigurePlot, hertz, Lab, Legend, Metrics, num, PlotStage, Slider, tone } from './LabParts.jsx';

const kinds = [['rectangular', tone.signal, 34], ['hann', tone.weights, 134]];

export default function SpectrumLab() {
  const [frequency, setFrequency] = useState(10);
  const [padding, setPadding] = useState(1);
  const [seconds, setSeconds] = useState(1);
  const [second, setSecond] = useState(false);
  const tones = [[frequency, 1], ...(second ? [[frequency + 0.5, 1]] : [])];
  const [rectangular, hann] = kinds.map(([kind]) => recordSpectrum({ tones, seconds, padding, kind, from: 4, to: 18 }));
  const peak = ({ points }) => `${Math.max(...points.map(([, value]) => value)).toFixed(3)} V`;
  const span = seconds > 4 ? 8 : 4;
  const signal = n => tones.reduce((sum, [f]) => sum + cosine(f, n / sampleRate), 0) / tones.length;
  return <Lab caption="Dots are the values that the transform reports, and the lines only join them. A full-weight record has a narrow main lobe and high sidelobes. The Hann window has a wider main lobe and low sidelobes. Zero padding adds dots. A longer record makes the lobes narrower.">
    <PlotStage formula="the weighted record"><Drawing height={232} label={`${seconds} seconds of the record with rectangular and Hann weights.`}>
      {width => kinds.map(([kind, color, y]) => { const n = seconds * sampleRate; const weights = windowWeights(kind, n); return <FigurePlot key={kind} x={16} y={y} w={width - 30} h={54} xDomain={[0, span * sampleRate]} yDomain={[-1.05, 1.05]} yLabel={kind === 'hann' ? 'Hann window' : 'Rectangular window'} xTicks={kind === 'hann' ? [0, 1, 2, 3, 4].map(k => k * span / 4).map(s => [s * sampleRate, String(s)]) : []} xLabel={kind === 'hann' ? 'Time (s)' : undefined}>{(px, py) => <><rect x={px(0)} y={py(1.05)} width={px(n) - px(0)} height={py(-1.05) - py(1.05)} fill={color} fillOpacity=".1" /><Curve points={weights.map((weight, k) => [k, weight * signal(k)])} px={px} py={py} tone={color} width={1.4} /></>}</FigurePlot>; })}
    </Drawing></PlotStage>
    <PlotStage formula="tone amplitude" status={`a dot every ${num(rectangular.spacing, 3)} Hz`}><Drawing height={290} label={`Spectra from 4 to 18 hertz of ${second ? 'two tones' : 'one tone'} at ${tones.map(([f]) => f).join(' and ')} hertz.`}>
      {width => <FigurePlot x={38} y={34} w={width - 54} h={204} xDomain={[4, 18]} yDomain={[0, 1.7]} xTicks={[4, 6, 8, 10, 12, 14, 16, 18]} yTicks={[0, 0.5, 1, 1.5]} yLabel="Peak amplitude (V)" xLabel="Frequency (Hz)">{(px, py) => <>{tones.map(([f]) => <path key={f} d={`M${px(f)} ${py(0)}V${py(1.7)}`} stroke={c.muted} strokeWidth="1.4" strokeDasharray="3 4" />)}
        {[[rectangular, tone.signal, '5 4'], [hann, tone.weights]].map(([{ points }, color, dash]) => <g key={color}><Curve points={points} px={px} py={py} tone={color} width={2.2} dash={dash} />{points.map(([f, value]) => <circle key={f} cx={px(f)} cy={py(value)} r={points.length > 120 ? 2.2 : 3.4} fill={color} />)}</g>)}</>}</FigurePlot>}
    </Drawing></PlotStage>
    <Legend items={[['Rectangular', tone.signal, 'dashed'], ['Periodic Hann', tone.weights], ['Real tone', c.muted, 'dotted']]} />
    <ControlGroup title="Tone and record">
      <Slider name="Tone frequency" value={frequency} min={8} max={14} step={0.5} format={hertz} onChange={setFrequency} />
      <Slider name="Transform size multiplier" value={padding} min={1} max={8} format={value => `${value}×`} onChange={setPadding} />
      <Slider name="Time recorded" value={seconds} min={1} max={8} format={value => `${value} s`} onChange={setSeconds} />
      <ChipToggle label="second tone, 0.5 Hz higher" checked={second} onChange={setSecond} />
    </ControlGroup>
    <Metrics items={[['Measured samples', String(rectangular.count)], ['Bin spacing', `${num(rectangular.spacing, 3)} Hz`], ['Rectangular peak bin', peak(rectangular)], ['Hann peak bin', peak(hann)]]} />
  </Lab>;
}
