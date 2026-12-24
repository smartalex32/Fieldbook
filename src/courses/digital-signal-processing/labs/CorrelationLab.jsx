import React, { useState } from 'react';
import { crossCorrelation, lagTemplate, lagTrace } from './models.js';
import { c, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, num, PlotStage, Segmented, Slider, StagePair, Stems, tone } from './LabParts.jsx';

const lagRange = [-2, 13];

export default function CorrelationLab() {
  const [lag, setLag] = useState(0);
  const [delay, setDelay] = useState(4);
  const [kind, setKind] = useState('single');
  const trace = lagTrace(kind, delay);
  const scores = crossCorrelation(trace, lagTemplate);
  const score = scores.find(([at]) => at === lag)[1];
  const best = Math.max(...scores.map(([, value]) => value));
  const winners = scores.filter(([, value]) => value > best - 1e-9).map(([at]) => at);
  const top = kind === 'offset' ? 8 : 4;
  return <Lab caption="The upper row is the measured trace, and the row below it is the template at the chosen lag. Values above each other are multiplied and added. That sum is one dot in the chart of scores.">
    <StagePair>
      <PlotStage formula="slide the template" status={winners.includes(lag) ? 'largest score' : undefined} tone="success"><Drawing height={290} maxWidth={440} label={`Template shifted by ${lag} samples against a trace whose shape starts at ${delay}.`}>
        {width => { const px = n => 30 + (n + 2) * (width - 48) / 17; return <>
          <FigurePlot x={24} y={30} w={width - 34} h={104} xDomain={[-2.4, 15.4]} yDomain={[-3, top]} yLabel="Trace">{(_, py) => <><path d={`M24 ${py(0)}H${width - 10}`} stroke={c.axis} /><Stems points={trace.map((value, n) => [n, value])} px={px} py={py} tone={tone.signal} r={4} /></>}</FigurePlot>
          <FigurePlot x={24} y={166} w={width - 34} h={76} xDomain={[-2.4, 15.4]} yDomain={[-3, 4]} yLabel="Template" xLabel="Sample index">{(_, py) => <><path d={`M24 ${py(0)}H${width - 10}`} stroke={c.axis} /><Stems points={lagTemplate.map((value, n) => [n + lag, value])} px={px} py={py} tone={tone.reference} r={5} width={3} /></>}</FigurePlot>
          <rect x={px(lag) - 8} y="30" width={px(lag + 2) - px(lag) + 16} height="212" rx="5" fill={tone.reference} fillOpacity=".1" stroke={tone.reference} strokeWidth="1.4" strokeDasharray="5 4" />
          {[0, 5, 10].map(n => <text key={n} x={px(n)} y={258} textAnchor="middle" fontSize="13" fontFamily="var(--mono)" fill={c.muted}>{n}</text>)}
        </>; }}
      </Drawing></PlotStage>
      <PlotStage formula="score at every lag"><Drawing height={290} maxWidth={440} label={`Score ${num(score)} at lag ${lag}. The largest score is ${num(best)}.`}>
        {width => { const limit = kind === 'offset' ? 32 : 16; return <FigurePlot x={38} y={34} w={width - 52} h={204} xDomain={[-2.5, 13.5]} yDomain={[-limit, limit]} xTicks={[0, 5, 10]} yTicks={[-limit, 0, limit]} yLabel="Score" xLabel="Lag (samples)">{(px, py) => <>
          <path d={`M${px(-2.5)} ${py(0)}H${px(13.5)}`} stroke={c.axis} /><Stems points={scores} px={px} py={py} tone={tone.result} r={3.6} width={2} /><path d={`M${px(lag)} ${py(-limit)}V${py(limit)}`} stroke={tone.reference} strokeWidth="1.6" strokeDasharray="5 4" /><circle cx={px(lag)} cy={py(score)} r="7.5" fill="none" stroke={c.ink} strokeWidth="2.6" />
        </>}</FigurePlot>; }}
      </Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Trace', tone.signal, 'marker'], ['Template 1, 3, −2', tone.reference, 'marker'], ['Score', tone.result, 'marker']]} />
    <ControlGroup title="Lag and trace">
      <Slider name="Lag" value={lag} min={lagRange[0]} max={lagRange[1]} format={value => `${num(value)} samples`} onChange={setLag} />
      <Slider name="Where the shape starts" value={delay} min={0} max={9} format={value => `index ${value}`} onChange={setDelay} />
      <Segmented label="Trace" value={kind} options={[['single', 'one shape'], ['repeats', 'repeating'], ['offset', 'with offset']]} onChange={setKind} />
    </ControlGroup>
    <Metrics items={[['Score at this lag', num(score)], ['Time offset at 100 Hz', `${num(lag * 10)} ms`], ['Largest score at', `lag ${winners.map(value => num(value)).join(', ')}`]]} />
  </Lab>;
}
