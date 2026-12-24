import React, { useState } from 'react';
import { cosine, realAlias, toneVerdict } from './models.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, hertz, Lab, Legend, Metrics, num, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

const verdicts = { safe: ['reported correctly', 'success'], limit: ['at the limit', 'signal'], aliased: ['aliased', 'danger'] };

export default function AliasingLab() {
  const [frequency, setFrequency] = useState(25);
  const [rate, setRate] = useState(80);
  const alias = realAlias(frequency, rate);
  const verdict = toneVerdict(frequency, rate);
  const folded = verdict === 'aliased';
  const ticks = Array.from({ length: Math.floor(rate / 10) + 1 }, (_, n) => n / rate);
  const corners = Array.from({ length: Math.ceil(240 / rate) + 1 }, (_, k) => k * rate / 2).filter(f => f < 120);
  return <Lab caption="When the tone is aliased, a second, dashed curve appears. Both curves pass through every dot, and the dots are all that is stored. The chart “where the tone is reported” covers every real tone at this sample rate. Below the Nyquist frequency the real and reported frequencies are equal.">
    <StagePair>
      <PlotStage formula="0.1 s of the signal" status={verdicts[verdict][0]} tone={verdicts[verdict][1]}><Drawing height={250} maxWidth={440} label={`A ${frequency} hertz cosine sampled at ${rate} hertz has the same samples as ${num(alias)} hertz.`}>
        {width => <FigurePlot x={34} y={34} w={width - 48} h={164} xDomain={[0, 100]} yDomain={[-1.15, 1.15]} xTicks={[0, 50, 100]} yTicks={[-1, 0, 1]} yLabel="Amplitude" xLabel="Time (ms)">{(px, py) => <>
          <Curve points={samples(ms => cosine(frequency, ms / 1000), 0, 100, 400)} px={px} py={py} tone={tone.signal} width={2} />{folded && <Curve points={samples(ms => cosine(alias, ms / 1000), 0, 100, 400)} px={px} py={py} tone={tone.unwanted} width={2.8} dash="7 4" />}
          {ticks.map(t => <circle key={t} cx={px(1000 * t)} cy={py(cosine(frequency, t))} r="5" fill={c.ink} />)}
        </>}</FigurePlot>}
      </Drawing></PlotStage>
      <PlotStage formula="where the tone is reported"><Drawing height={250} maxWidth={440} label={`The reported frequency folds at ${rate / 2} hertz.`}>
        {width => <FigurePlot x={38} y={34} w={width - 58} h={164} xDomain={[0, 120]} yDomain={[0, 90]} xTicks={[0, 40, 80, 120]} yTicks={[0, 40, 80]} yLabel="Reported frequency (Hz)" xLabel="Real frequency (Hz)">{(px, py) => <>
          <line x1={px(0)} x2={px(120)} y1={py(rate / 2)} y2={py(rate / 2)} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="7 4" /><Curve points={[...corners, 120].map(f => [f, realAlias(f, rate)])} px={px} py={py} tone={tone.result} width={2.8} />
          <path d={`M${px(frequency)} ${py(0)}V${py(alias)}H${px(0)}`} fill="none" stroke={c.ink} strokeWidth="1.5" strokeDasharray="3 4" /><circle cx={px(frequency)} cy={py(alias)} r="7" fill={folded ? tone.unwanted : tone.signal} />
        </>}</FigurePlot>}
      </Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Real tone', tone.signal], ['Tone with the same samples', tone.unwanted, 'dashed'], ['Samples', c.ink, 'marker'], ['Nyquist frequency', tone.limit, 'dashed']]} />
    <ControlGroup title="Tone and clock">
      <Slider name="Source frequency" value={frequency} min={0} max={120} format={hertz} onChange={setFrequency} />
      <Slider name="Sample rate" value={rate} min={40} max={160} step={10} format={hertz} onChange={setRate} />
    </ControlGroup>
    <Metrics items={[['Nyquist frequency', hertz(rate / 2)], ['Apparent frequency', hertz(num(alias))], ['Turns between samples', num(frequency / rate)]]} />
  </Lab>;
}
