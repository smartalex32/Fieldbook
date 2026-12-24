import React, { useMemo, useState } from 'react';
import { spreadOf, toyForecasts } from './system-models.js';
import { c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Playback, PlotStage, Segmented, StagePair, tone, usePlayhead } from './LabParts.jsx';

const errors = { large: 1, medium: 0.1, small: 0.001 };
const days = 15;
const bins = Array.from({ length: 10 }, (_, k) => -20 + k * 4);
const shares = values => bins.map(from => values.filter(v => v >= from && v < from + 4).length / values.length);
let usual;
const usualShares = () => { usual ??= shares(toyForecasts({ startError: 1, runs: 1, days: 400 })[0].slice(100)); return usual; };

export default function EnsembleLab() {
  const [start, setStart] = useState('medium');
  const time = usePlayhead({ duration: days, rate: 1, step: 0.5, initial: 4 });
  const runs = useMemo(() => toyForecasts({ startError: errors[start], days }), [start]);
  const spread = useMemo(() => runs[0].map((_, k) => spreadOf(runs.map(run => run[k]))), [runs]);
  const index = Math.round(time.time * 20); const now = runs.map(run => run[index]);
  const lost = spread.findIndex(v => v > 4) / 20;
  const today = shares(now);
  return <Lab caption="This toy weather follows three simple equations with no chance in them. All 21 runs use the same equations. Only the starting values differ, and by very little.">
    <StagePair>
      <PlotStage formula="21 runs of the same model"><Drawing height={250} maxWidth={440} label={`At day ${count(time.time, 1)} the runs lie between ${count(Math.min(...now), 1)} and ${count(Math.max(...now), 1)}.`}>{width => <FigurePlot x={42} y={34} w={width - 60} h={160} xDomain={[0, days]} yDomain={[-20, 20]} xTicks={[0, 5, 10, 15]} yTicks={[[-20, '−20'], 0, 20]} xLabel="Days ahead" yLabel="Toy weather value">{(px, py) => <>{runs.map((run, k) => <Curve key={k} points={run.filter((_, i) => i % 2 === 0).map((v, i) => [i / 10, v])} px={px} py={py} tone={tone.water} width={1} />)}<path d={`M${px(time.time)} ${py(-20)}V${py(20)}`} stroke={c.ink} strokeWidth="1.8" />{now.map((v, k) => <circle key={k} cx={px(time.time)} cy={py(v)} r="3.4" fill={tone.load} />)}</>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula={`where the runs are on day ${count(time.time, 1)}`}><Drawing height={250} maxWidth={440} label="Bars show the share of runs in each range on this day. The outline shows how often each range occurs over a very long run.">{width => <FigurePlot x={48} y={34} w={width - 66} h={160} xDomain={[-20, 20]} yDomain={[0, 1]} xTicks={[[-20, '−20'], 0, 20]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="Toy weather value" yLabel="Share">{(px, py) => <>{today.map((v, k) => v > 0 && <rect key={k} x={px(bins[k]) + 1} y={py(v)} width={px(4) - px(0) - 2} height={py(0) - py(v)} fill={tone.load} fillOpacity=".45" stroke={tone.load} strokeWidth="1.4" />)}<path d={'M' + usualShares().flatMap((v, k) => [`${px(bins[k])} ${py(v)}`, `${px(bins[k] + 4)} ${py(v)}`]).join('L')} fill="none" stroke={tone.store} strokeWidth="2.6" />{spread[index] < 0.5 && <Mark x={px(0)} y={py(0.72)}>still one answer</Mark>}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step half a day" readout={`day ${count(time.time, 1)}`} />
    <Legend items={[['Forecast runs', tone.water], ['Runs on this day', tone.load], ['Long-run pattern (climate)', tone.store]]} />
    <ControlGroup title="How well is today known?">
      <Segmented label="Error in the starting value" value={start} onChange={setStart} options={[['large', '±1'], ['medium', '±0.1'], ['small', '±0.001']]} />
    </ControlGroup>
    <Metrics items={[['Spread on this day', count(spread[index], 2)], ['Spread first passes 4', lost > 0 ? `day ${count(lost, 1)}` : 'not in 15 days']]} />
  </Lab>;
}
