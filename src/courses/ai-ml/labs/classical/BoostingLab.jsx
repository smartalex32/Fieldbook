import React, { useMemo, useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Case, Chart, Curve, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { boostingRun } from './classical-models.js';

const last = 100;

export default function BoostingLab() {
  const [rate, setRate] = useState(0.3);
  const [depth, setDepth] = useState(1);
  const clock = usePlayhead({ duration: last, rate: 5, step: 1, initial: 3 });
  const round = Math.floor(clock.time + 1e-6);
  const run = useMemo(() => boostingRun(rate, depth), [rate, depth]);
  const fitted = round === 0 ? run.truth.map(([x]) => [x, run.baseline]) : run.history[round - 1].fitted;
  const next = run.history[round];
  const errors = run.history.slice(0, last);
  const best = errors.reduce((low, entry) => entry.testMse < low.testMse ? entry : low);
  const top = Math.max(1.2, Math.ceil(Math.max(errors[0].trainMse, errors[0].testMse) * 5) / 5);
  const now = round === 0 ? null : run.history[round - 1];
  const largest = Math.max(...next.residuals.map(([, value]) => Math.abs(value)));
  return <MlLab quiet={clock.playing}
    message={round === 0 ? 'Start with one number for everything: the average reading.'
      : now.trainMse < 0.0005 ? 'The trees now repeat every training reading, noise included. There is almost nothing left to learn from them.'
      : now.testMse > best.testMse * 1.1 && round > best.round ? 'The model is now chasing noise. Training error still falls, but the error on new readings has risen.'
        : `Each new tree learns the red misses that remain, and ${rate > 0.995 ? 'all of its answer is added at once' : `only ${percent(rate)} of its answer is added`}.`}
    metrics={[
      ['Trees so far', round],
      ['Largest miss left', fixed(largest)],
      ['Training error (MSE)', now ? fixed(now.trainMse, 3) : 'not started'],
      ['Error on new readings (MSE)', now ? fixed(now.testMse, 3) : 'not started'],
      ['Lowest error on new readings', `after ${best.round} ${best.round === 1 ? 'tree' : 'trees'}`],
    ]}
    caption="The trees fit 60 noisy readings with one input, and 200 others measure the error on new data. This is squared-error boosting. Other losses fit their own gradients instead of plain misses.">
    <StagePair>
      <PlotStage formula="model so far" status={`${round} ${round === 1 ? 'tree' : 'trees'}`}>
        <Drawing height={250} maxWidth={460} label={`Stepped prediction after ${round} trees, with a stick from each reading to the prediction. Largest miss ${fixed(largest)}.`}>
          {width => <Chart box={[34, 32, width - 12, 206]} xDomain={[-1.03, 1.03]} yDomain={[-2, 4]} xTicks={[-1, 0, 1]} yTicks={[-2, 0, 2, 4]} xLabel="input x" yLabel="reading y">
            {(x, y) => <>
              {run.train.map(([a, b], index) => <Wire key={index} d={`M${x(a)} ${y(b)}V${y(b - next.residuals[index][1])}`} tone={tone.error} width={2} />)}
              <Curve points={run.truth} x={x} y={y} stroke={tone.check} dash="6 4" width={1.8} />
              <Curve points={fitted} x={x} y={y} width={3} />
              {run.train.map(([a, b], index) => <Case key={index} x={x(a)} y={y(b)} r={3.4} />)}
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="misses, and the next tree">
        <Drawing height={250} maxWidth={460} label={`Remaining misses and the next tree of depth ${depth} fitted to them.`}>
          {width => <Chart box={[34, 32, width - 12, 206]} xDomain={[-1.03, 1.03]} yDomain={[-3, 3]} xTicks={[-1, 0, 1]} yTicks={[-2, 0, 2]} xLabel="input x" yLabel="miss">
            {(x, y) => <>
              <Wire d={`M${x(-1.03)} ${y(0)}H${x(1.03)}`} />
              {next.residuals.map(([a, b], index) => <g key={index}>
                <Wire d={`M${x(a)} ${y(0)}V${y(b)}`} tone={tone.error} width={2} />
                <circle cx={x(a)} cy={y(b)} r="3" fill={tone.error} />
              </g>)}
              <Curve points={next.tree} x={x} y={y} width={3} />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <PlotStage formula="error as trees are added">
      <Drawing height={196} maxWidth={760} label={`Training and new-reading error over 100 trees. The lowest error on new readings is after ${best.round} trees.`}>
        {width => <Chart box={[40, 32, width - 14, 152]} xDomain={[0, last]} yDomain={[0, top]} xTicks={[0, 25, 50, 75, 100]} yTicks={[0, 0.5, 1, 1.5].filter(tick => tick < top - 0.1)} xLabel="trees added" yLabel="mean squared error">
          {(x, y) => <>
            <Wire d={`M${x(round)} ${y(0)}V${y(top)}`} />
            <Curve points={errors.map(entry => [entry.round, entry.trainMse])} x={x} y={y} stroke={tone.data} />
            <Curve points={errors.map(entry => [entry.round, entry.testMse])} x={x} y={y} stroke={tone.check} dash="7 4" />
            {now && [[now.trainMse, tone.data], [now.testMse, tone.check]].map(([value, fill]) => <circle key={fill} cx={x(round)} cy={y(value)} r="5.5" fill={fill} stroke={c.plot} />)}
          </>}
        </Chart>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Miss', tone.error], ['Prediction or next tree', tone.model], ['Readings and training error', tone.data], ['Truth and error on new readings', tone.check, 'dashed']]} />
    <PlaybackBar playing={clock.playing} disabled={clock.disabled} onTogglePlay={clock.toggle} onStep={clock.step} onReset={clock.reset} stepLabel="Next tree" readout={`${round} of ${last} trees`} />
    <ControlGroup title="How each tree learns">
      <Slider name="Learning rate" value={rate} min={0.02} max={1} step={0.01} format={value => fixed(value)} onChange={setRate} />
      <Slider name="Tree depth" value={depth} min={1} max={6} onChange={setDepth} />
    </ControlGroup>
  </MlLab>;
}
