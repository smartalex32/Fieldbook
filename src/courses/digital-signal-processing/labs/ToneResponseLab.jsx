import React, { useState } from 'react';
import { cosine, response, runningTransform, sampleRate } from './models.js';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, complexText, hertz, Lab, Legend, Metrics, num, PlotStage, samples, Segmented, Slider, StagePair, tone } from './LabParts.jsx';

const filters = { average: [0.5, 0.5], pair: [2, 1], difference: [0.5, -0.5] };

export default function ToneResponseLab() {
  const [frequency, setFrequency] = useState(20);
  const [kind, setKind] = useState('average');
  const taps = filters[kind];
  const reach = kind === 'pair' ? 3 : 1;
  const result = response(taps, frequency);
  const points = runningTransform(taps, 2 * Math.PI * frequency / sampleRate);
  const degrees = result.phase === null ? null : result.phase * 180 / Math.PI;
  const output = ms => result.gain * Math.cos(2 * Math.PI * frequency * ms / 1000 + (result.phase ?? 0));
  return <Lab caption="Each tap gives one arrow, and each tick turns the next arrow clockwise by the same angle. The thick arrow is their sum. Its length is the gain, and its direction is the phase shift.">
    <StagePair>
      <PlotStage formula="add the turned taps" status={result.gain < 1e-9 ? 'the arrows cancel' : undefined} tone="danger"><Drawing height={270} maxWidth={440} label={`The taps add up to ${num(result.real)} and ${num(result.imaginary)} j.`}>
        {width => { const unit = Math.min(width * 0.42, 116) / reach; const [x, y] = [width / 2 - (kind === 'pair' ? unit * 0.6 : 0), 135]; const at = ([a, b]) => [x + a * unit, y - b * unit]; const end = at(points[2]); return <>
          <path d={`M10 ${y}H${width - 10}M${x} 12V258`} stroke={c.axis} strokeWidth="1.4" />{[1, 2].slice(0, kind === 'pair' ? 2 : 1).map(r => <circle key={r} cx={x} cy={y} r={r * unit} fill="none" stroke={c.axis} strokeDasharray="4 4" />)}
          {points.slice(1).map((point, k) => { const [x1, y1] = at(points[k]); const [x2, y2] = at(point); return <Arrow key={k} x1={x1} y1={y1} x2={x2} y2={y2} color={tone.weights} width={2.8} head={10} />; })}
          {result.gain > 0.03 ? <Arrow x1={x} y1={y} x2={end[0]} y2={end[1]} color={tone.result} width={4} head={13} /> : <circle cx={x} cy={y} r="7" fill={tone.result} />}
        </>; }}
      </Drawing></PlotStage>
      <PlotStage formula="gain at every frequency"><Drawing height={270} maxWidth={440} label={`Gain ${num(result.gain, 3)} at ${frequency} hertz.`}>
        {width => <FigurePlot x={38} y={34} w={width - 54} h={184} xDomain={[0, 40]} yDomain={[0, reach * 1.1]} xTicks={[0, 10, 20, 30, 40]} yTicks={kind === 'pair' ? [0, 1, 2, 3] : [0, 0.5, 1]} yLabel="Gain" xLabel="Frequency (Hz)">{(px, py) => <><Curve points={samples(f => response(taps, f).gain, 0, 40)} px={px} py={py} tone={tone.weights} width={3} /><path d={`M${px(frequency)} ${py(0)}V${py(result.gain)}`} stroke={c.ink} strokeWidth="1.5" strokeDasharray="3 4" /><circle cx={px(frequency)} cy={py(result.gain)} r="7" fill={tone.result} /></>}</FigurePlot>}
      </Drawing></PlotStage>
    </StagePair>
    <PlotStage formula="the tone before and after"><Drawing height={220} label={`A ${frequency} hertz tone of size 1 leaves with size ${num(result.gain, 3)}.`}>
      {width => <FigurePlot x={38} y={34} w={width - 54} h={134} xDomain={[0, 100]} yDomain={[-reach * 1.1, reach * 1.1]} xTicks={[0, 25, 50, 75, 100]} yTicks={[-reach, 0, reach]} yLabel="Amplitude" xLabel="Time (ms)">{(px, py) => <><Curve points={samples(ms => cosine(frequency, ms / 1000), 0, 100, 240)} px={px} py={py} tone={tone.signal} width={2.4} dash="6 4" /><Curve points={samples(output, 0, 100, 240)} px={px} py={py} tone={tone.result} width={3} /></>}</FigurePlot>}
    </Drawing></PlotStage>
    <Legend items={[['Turned taps and gain curve', tone.weights], ['Input tone', tone.signal, 'dashed'], ['Sum and output', tone.result]]} />
    <ControlGroup title="Tone and filter">
      <Slider name="Tone frequency" value={frequency} min={0} max={40} format={hertz} onChange={setFrequency} />
      <Segmented label="Taps" value={kind} options={[['average', '½, ½'], ['pair', '2, 1'], ['difference', '½, −½']]} onChange={setKind} />
    </ControlGroup>
    <Metrics items={[['Turn between samples', `${num(360 * frequency / sampleRate, 1)}°`], ['Sum of the arrows', complexText(result.real, result.imaginary)], ['Gain', num(result.gain, 3)], ['Phase', degrees === null ? 'none at zero gain' : `${num(degrees, 1)}°`]]} />
  </Lab>;
}
