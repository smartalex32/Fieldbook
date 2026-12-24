import React, { useState } from 'react';
import { lowPassTaps, response, sampleRate } from './models.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, hertz, Lab, Legend, Metrics, num, PlotStage, samples, Segmented, Slider, StagePair, Stems, tone } from './LabParts.jsx';

const limits = { pass: [10, 0.85], stop: [30, 0.25], delayMs: 25 };
/** Without a window the gain can overshoot 1 by a third. */
const gainTop = 1.4;

export default function FirLab() {
  const [count, setCount] = useState(5);
  const [cutoff, setCutoff] = useState(20);
  const [kind, setKind] = useState('hann');
  const taps = lowPassTaps(count, cutoff, sampleRate, kind);
  const gain = f => response(taps, f).gain;
  const delay = 1000 * (count - 1) / 2 / sampleRate;
  const passOk = gain(limits.pass[0]) >= limits.pass[1];
  const stopOk = gain(limits.stop[0]) <= limits.stop[1];
  const delayOk = delay <= limits.delayMs;
  const missed = [!passOk && '10 Hz gain', !stopOk && '30 Hz gain', !delayOk && 'delay'].filter(Boolean);
  const onlyMiddle = count === 3 && kind === 'hann';
  const verdict = ok => ok ? 'met' : 'missed';
  return <Lab caption="The tap weights decide the gain curve. More taps make the curve steeper, but the centre tap moves to a later index and the delay grows. The marks are the limits at 10 and 30 Hz.">
    <StagePair>
      <PlotStage formula={`${count} taps`} status={onlyMiddle ? 'end weights are zero' : delayOk ? undefined : 'too much delay'} tone={onlyMiddle ? 'signal' : 'danger'}><Drawing height={270} maxWidth={440} label={`${count} taps with the largest, ${num(taps[(count - 1) / 2], 3)}, at index ${(count - 1) / 2}.`}>
        {width => <FigurePlot x={40} y={34} w={width - 54} h={184} xDomain={[-0.6, count - 0.4]} yDomain={[-0.2, 1]} xTicks={[0, (count - 1) / 2, count - 1]} yTicks={[0, 0.5, 1]} yLabel="Tap weight" xLabel="Tap index (samples)">{(px, py) => <><path d={`M${px(-0.6)} ${py(0)}H${px(count - 0.4)}`} stroke={c.axis} strokeWidth="1.4" /><path d={`M${px((count - 1) / 2)} ${py(-0.2)}V${py(1)}`} stroke={tone.reference} strokeWidth="1.8" strokeDasharray="5 4" /><Stems points={taps.map((value, n) => [n, value])} px={px} py={py} tone={tone.weights} r={count > 15 ? 3.6 : 5} width={2.6} /></>}</FigurePlot>}
      </Drawing></PlotStage>
      <PlotStage formula="gain at every frequency" status={missed.length ? `misses: ${missed.join(', ')}` : 'meets all three limits'} tone={missed.length ? 'danger' : 'success'}><Drawing height={270} maxWidth={440} label={`Gain ${num(gain(10), 3)} at 10 hertz and ${num(gain(30), 3)} at 30 hertz.`}>
        {width => <FigurePlot x={40} y={34} w={width - 56} h={184} xDomain={[0, 40]} yDomain={[0, gainTop]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 0.5, 1]} yLabel="Gain" xLabel="Frequency (Hz)">{(px, py) => <>
          <path d={`M${px(10)} ${py(0)}V${py(0.85)}`} stroke={tone.limit} strokeWidth="7" strokeOpacity=".3" /><path d={`M${px(30)} ${py(0.25)}V${py(gainTop)}`} stroke={tone.limit} strokeWidth="7" strokeOpacity=".3" /><path d={`M${px(10) - 10} ${py(0.85)}h20M${px(30) - 10} ${py(0.25)}h20`} stroke={tone.limit} strokeWidth="3.4" />
          <Curve points={samples(gain, 0, 40, 200)} px={px} py={py} tone={tone.weights} width={3} />{[[10, passOk], [30, stopOk]].map(([f, ok]) => <circle key={f} cx={px(f)} cy={py(gain(f))} r="6.5" fill={ok ? tone.result : tone.unwanted} />)}
        </>}</FigurePlot>}
      </Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Taps and their gain', tone.weights], ['Middle tap', tone.reference, 'dashed'], ['Forbidden range', tone.limit, 'band'], ['Missed limit', tone.unwanted, 'marker']]} />
    <ControlGroup title="Design">
      <Slider name="Ideal cutoff" value={cutoff} min={5} max={35} format={hertz} onChange={setCutoff} />
      <Slider name="Number of taps" value={count} min={3} max={25} step={2} onChange={setCount} />
      <Segmented label="Window" value={kind} options={[['hann', 'Hann'], ['rectangular', 'none']]} onChange={setKind} />
    </ControlGroup>
    <Metrics items={[['Gain at 10 Hz, at least 0.85', `${num(gain(10), 3)}, ${verdict(passOk)}`], ['Gain at 30 Hz, at most 0.25', `${num(gain(30), 3)}, ${verdict(stopOk)}`], ['Delay, at most 25 ms', `${num(delay, 1)} ms, ${verdict(delayOk)}`]]} />
  </Lab>;
}
