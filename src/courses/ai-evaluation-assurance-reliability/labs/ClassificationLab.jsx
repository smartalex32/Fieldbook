import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Note, range, Request, tone } from '../drawing.jsx';
import { Bench, rate, Result } from './bench.jsx';
import { classification, scoreGroups } from './metrics.js';

const slices = [['all', 'All tasks'], ['routine', 'Routine'], ['changed', 'Changed conditions'], ['empty', 'Empty slice']];
const pitch = 9;

/** One mark for each request. Requests that need review stack upwards and the others hang downwards. */
function ScoreStacks({ slice, threshold, result }) {
  const { tp, fp, fn, tn, support } = result;
  return <Drawing height={354} maxWidth={680} label={`Threshold ${threshold.toFixed(2)}. ${tp} caught, ${fn} missed, ${fp} unnecessary alerts, ${tn} correctly left alone.`}>
    {width => {
      const px = score => 14 + score * (width - 28);
      const middle = 196;
      // Between two scores, so that a request exactly at the threshold falls on the review side.
      const line = px(threshold - 0.025);
      return <>
        <rect x={line} y="26" width={width - 6 - line} height="278" fill={tone.limit} fillOpacity=".1" />
        <path d={`M8 ${middle}H${width - 8}`} stroke={c.axis} strokeWidth="1.6" />
        {scoreGroups(slice).map(({ score, positive, negative }) => <g key={score}>
          {range(positive).map(index => <Request key={index} x={px(score)} y={middle - 8 - index * pitch} review r={4.2} missed={score < threshold} />)}
          {range(negative).map(index => <Request key={'n' + index} x={px(score)} y={middle + 9 + index * pitch} r={4.2} missed={score >= threshold} />)}
        </g>)}
        <path d={`M${line} 22V304`} stroke={tone.limit} strokeWidth="2.6" />
        {support === 0 ? <Note x={width / 2} y={120} weight={700}>no scored tasks</Note> : <>
          <Note x={8} y={16} anchor="start" tone={fn ? tone.fail : c.ink}>missed: {fn}</Note><Note x={width - 8} y={16} anchor="end" tone={tone.truth}>caught: {tp}</Note>
          <Note x={8} y={313} anchor="start">left alone: {tn}</Note><Note x={width - 8} y={313} anchor="end" tone={fp ? tone.fail : c.ink}>false alarms: {fp}</Note>
        </>}
        {[[0, 'start'], [0.5, 'middle'], [1, 'end']].map(([value, anchor]) => <Note key={value} x={value === 0 ? 8 : value === 1 ? width - 8 : px(value)} y={331} anchor={anchor} mono weight={500} tone={c.muted}>{value}</Note>)}
        <Note x={px(0.5)} y={348} tone={c.muted}>review score</Note>
      </>;
    }}
  </Drawing>;
}

export default function ClassificationLab({ initialThreshold = 0.7, initialSlice = 'all' }) {
  const [slice, setSlice] = useState(initialSlice);
  const [threshold, setThreshold] = useState(initialThreshold);
  const result = classification(slice, threshold);
  const { tp, fp, fn, tn, support, precision, recall, f1, accuracy } = result;
  return <Bench>
    <PlotStage formula="send if score ≥ threshold" status={`${tp + fp} sent to review`} tone="signal">
      <ScoreStacks slice={slice} threshold={threshold} result={result} />
    </PlotStage>
    <Legend items={[['Needs review', tone.review, 'marker'], ['Self-service is enough', tone.plain, 'marker'], ['Wrong decision (ring)', tone.fail, 'marker'], ['Threshold', tone.limit]]} />
    <ControlGroup title="Set the threshold">
      <Slider name="Review threshold" value={threshold} min={0} max={1} step={0.05} format={value => value.toFixed(2)} onChange={setThreshold} />
      <Segmented label="Task slice" options={slices} value={slice} onChange={setSlice} />
    </ControlGroup>
    <Result items={[
      ['Support', support + ' scored tasks'],
      ['Precision', rate(precision, tp, tp + fp)],
      ['Recall', rate(recall, tp, tp + fn)],
      ['F1', rate(f1, 2 * tp, 2 * tp + fp + fn)],
      ['Accuracy', rate(accuracy, tp + tn, support)],
    ]}>
      {support === 0 ? 'Empty slice. There are no scored tasks behind these rates.'
        : tp + fp === 0 ? `Nothing is sent. All ${fn} requests that need review are missed, and precision has no alerts to divide by.`
          : fn === 0 ? `Nothing is missed, and engineers get ${fp} unnecessary ${fp === 1 ? 'alert' : 'alerts'} among ${tp + fp}.`
            : `Engineers get ${tp + fp} alerts, ${fp || 'none'} of them unnecessary. The system misses ${fn} of the ${tp + fn} requests that need review.`}
    </Result>
  </Bench>;
}
