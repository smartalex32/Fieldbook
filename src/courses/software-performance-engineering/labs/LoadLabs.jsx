import React, { useState } from 'react';
import { Limit, Text, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Drawing, FigurePlot, Legend, ms, PlotStage, Slider, StagePair } from './bench.jsx';
import { gateTrial, simulateLoad } from './models.js';

const niceTop = (value, steps) => steps.find(step => step >= value) ?? steps.at(-1);

export function LoadLab() {
  const [rate, setRate] = useState(50);
  const [varied, setVaried] = useState(true);
  const [run, setRun] = useState(1);
  const load = simulateLoad({ rate, varied, seed: run * 11 });
  const queueTop = niceTop(Math.max(...load.sampled.map(([, count]) => count)), [5, 10, 20, 50, 100, 200, 500, 1000]);
  const timeTop = niceTop(load.p99 * 1.05, [50, 100, 200, 400, 1000, 2000, 5000, 10000]);
  const bins = Array(20).fill(0);
  for (const { response } of load.jobs) if (response < timeTop) bins[Math.floor(response / timeTop * 20)] += 1;
  const share = Math.max(...bins) / load.jobs.length;
  const shareTop = share > 0.5 ? 1 : share > 0.25 ? 0.5 : 0.25;
  const over = rate > 100;
  return <Bench caption="One worker for 20 s, with random gaps between arrivals. The work takes 10 ms on average, so the worker can finish at most 100 a second. All requests are admitted. Replies beyond the p99 may lie outside the second chart. The scales change with the load, so read the numbers on the axes."
    items={[['Worker busy', `${(load.busy * 100).toFixed(0)}%`], ['p50', ms(load.p50)], ['p95', ms(load.p95)], ['p99', ms(load.p99)], ['Unfinished after 20 s', load.left]]}
    result={over ? 'More work arrives than the worker can finish. The queue keeps growing, so these percentiles depend on how long you measure.'
      : rate === 100 ? 'On average, exactly as much work arrives as the worker can do. There is no spare time left to clear a queue.'
      : load.p95 > 100 ? `The worker still keeps up over the long run. But short crowds now cause queues that take long to clear, and the p95 is ${(load.p95 / 10).toFixed(0)} times the work itself.` : 'Queues form now and then and disappear again quickly.'}>
    <StagePair>
      <PlotStage formula="Requests inside, over time" status={over ? 'above the limit' : rate === 100 ? 'at the limit' : 'below the limit'} tone={over ? 'danger' : 'success'}>
        <Drawing height={256} maxWidth={420} label={`At ${rate} arrivals a second up to ${Math.max(...load.sampled.map(([, count]) => count))} requests are inside.`}>
          {width => <FigurePlot x={46} y={34} w={width - 60} h={168} xDomain={[0, 20]} yDomain={[0, queueTop]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, queueTop / 2, queueTop]} xLabel="Time (s)" yLabel="Requests">{(px, py) => <path d={'M' + load.sampled.map(([at, count]) => `${px(at).toFixed(1)} ${py(count).toFixed(1)}`).join('L')} fill="none" stroke={tone.wait} strokeWidth="1.8" strokeLinejoin="round" />}</FigurePlot>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="How long the replies take" status={`p95 ${ms(load.p95)}`} tone={load.p95 > 100 ? 'danger' : 'success'}>
        <Drawing height={256} maxWidth={420} label={`Median ${ms(load.p50)}, p95 ${ms(load.p95)}, p99 ${ms(load.p99)}.`}>
          {width => <FigurePlot x={52} y={34} w={width - 70} h={168} xDomain={[0, timeTop]} yDomain={[0, shareTop]} xTicks={[0, timeTop / 2, timeTop]} yTicks={[0, shareTop / 2, shareTop].map(value => [value, `${value * 100}%`])} xLabel="Response time (ms)" yLabel="Share of replies">{(px, py) => <>
            {bins.map((count, index) => count > 0 && <rect key={index} x={px(index * timeTop / 20) + 0.5} y={py(count / load.jobs.length)} width={px(timeTop / 20) - px(0) - 1} height={py(0) - py(count / load.jobs.length)} fill={tone.work} fillOpacity=".5" />)}
            <Limit x={px(load.p50)} from={py(shareTop)} to={py(0)} tone={tone.good} /><Limit x={px(load.p95)} from={py(shareTop)} to={py(0)} tone={tone.wait} /><Limit x={px(load.p99)} from={py(shareTop)} to={py(0)} tone={tone.bad} />
          </>}</FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['p50', tone.good, 'dashed'], ['p95', tone.wait, 'dashed'], ['p99', tone.bad, 'dashed']]} />
    <ControlGroup title="Load">
      <Slider name="Arrivals a second" min={10} max={120} step={5} value={rate} onChange={setRate} />
      <Slider name="Repeat with other chance" min={1} max={6} value={run} format={value => `run ${value}`} onChange={setRun} />
      <ChipToggle label="Work varies in length" checked={varied} onChange={setVaried} />
    </ControlGroup>
  </Bench>;
}

export function GateLab() {
  const [slowdown, setSlowdown] = useState(0);
  const [noise, setNoise] = useState(8);
  const [pairs, setPairs] = useState(1);
  const trial = gateTrial({ slowdown, noise, pairs });
  const bad = slowdown > 10;
  const wrong = bad ? 1 - trial.blocked : trial.blocked;
  const [low, high, bin] = [-70, 90, 5];
  const bins = Array((high - low) / bin).fill(0);
  for (const value of trial.medians) bins[Math.ceil((value - low) / bin) - 1] += 1; // A change of exactly 10 ms is still released.
  return <Bench caption="The rule was fixed beforehand: block the release if the middle change is above 10 ms. The noise is random and has a bell shape. In a real project you do not know the true change. Here you do, so you can see how often the rule is wrong."
    items={[['Middle change', `${trial.median >= 0 ? '+' : '−'}${Math.abs(trial.median).toFixed(1)} ms`], ['This test', trial.blocks ? 'Blocks' : 'Releases'], ['Blocked in 200 tests', `${(trial.blocked * 100).toFixed(0)}%`], ['Wrong decisions', `${(wrong * 100).toFixed(0)}%`]]}
    result={wrong < 0.02 ? 'With these settings the rule is almost never wrong.' : bad ? `The change is really too slow, and ${(wrong * 100).toFixed(0)}% of the tests let it through. ${pairs < 15 ? 'More pairs make the middle value steadier.' : 'The true change lies close to the limit, or the noise is large.'}`
      : `The change is within the limit, and ${(wrong * 100).toFixed(0)}% of the tests block it all the same. ${pairs < 15 ? 'More pairs make the middle value steadier.' : 'The true change lies close to the limit, or the noise is large.'}`}>
    <StagePair>
      <PlotStage formula="One test" status={trial.blocks ? 'block' : 'release'} tone={trial.blocks ? 'danger' : 'success'}>
        <Drawing height={250} maxWidth={420} label={`Changes of ${pairs} ${pairs === 1 ? 'pair' : 'pairs'}: ${trial.changes.map(value => value.toFixed(0)).join(', ')} ms. The middle is ${trial.median.toFixed(1)} ms.`}>
          {width => <FigurePlot x={20} y={34} w={width - 38} h={162} xDomain={[low, high]} yDomain={[0, 16]} xTicks={[-50, 0, 50]} xLabel="Change in p95 (ms)">{(px, py) => <>
            <rect x={px(10)} y={py(16)} width={px(high) - px(10)} height={py(0) - py(16)} fill={tone.bad} fillOpacity=".1" /><Limit x={px(10)} from={py(16)} to={py(0)} />
            {trial.changes.map((value, index) => <circle key={index} cx={px(value)} cy={py(15 - index)} r="4" fill={tone.work} />)}
            <path d={`M${px(trial.median)} ${py(16)}V${py(0)}`} stroke={tone.good} strokeWidth="2.6" />
          </>}</FigurePlot>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="The same test 200 times" status={`${(wrong * 100).toFixed(0)}% wrong`} tone={wrong > 0.05 ? 'danger' : 'success'}>
        <Drawing height={250} maxWidth={420} label={`${(trial.blocked * 200).toFixed(0)} of 200 tests block the release.`}>
          {width => <FigurePlot x={46} y={34} w={width - 64} h={162} xDomain={[low, high]} yDomain={[0, 200]} xTicks={[-50, 0, 50]} yTicks={[0, 100, 200]} xLabel="Middle change (ms)" yLabel="Tests">{(px, py) => <>
            {bins.map((count, index) => count > 0 && <rect key={index} x={px(low + index * bin) + 0.5} y={py(count)} width={px(bin) - px(0) - 1} height={py(0) - py(count)} fill={low + index * bin >= 10 ? tone.bad : tone.work} fillOpacity=".55" />)}
            <Limit x={px(10)} from={py(200)} to={py(0)} /><path d={`M${px(slowdown)} ${py(200)}V${py(180)}`} stroke={c.ink} strokeWidth="3" />
          </>}</FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['One pair', tone.work, 'dot'], ['Middle of the pairs', tone.good], ['Limit', tone.bad, 'dashed'], ['True change', c.ink]]} />
    <ControlGroup title="Change and measurement">
      <Slider name="True change" min={0} max={20} value={slowdown} format={value => `+${value} ms`} onChange={setSlowdown} />
      <Slider name="Noise of one pair" min={0} max={15} value={noise} format={value => `${value} ms`} onChange={setNoise} />
      <Slider name="Pairs measured" min={1} max={15} step={2} value={pairs} onChange={setPairs} />
    </ControlGroup>
  </Bench>;
}
