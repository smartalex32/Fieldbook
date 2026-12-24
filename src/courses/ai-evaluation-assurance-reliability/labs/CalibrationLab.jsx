import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Note, Outcome, tone } from '../drawing.jsx';
import { Bench, percent, rate, Result } from './bench.jsx';
import { calibration, calibrationSamples } from './metrics.js';

const axis = { x: 46, xDomain: [0, 1], xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1] };

/** Ten answers above their confidence. Answers left of the cutoff are handed to a person. */
function AnswerStrip({ samples, cutoff, result }) {
  const right = samples.toSorted((a, b) => a.correct - b.correct);
  return <Drawing height={224} maxWidth={560} label={`Cutoff ${cutoff.toFixed(2)}. ${result.answered} of 10 answers are given and ${result.errors} of those are wrong.`}>
    {width => <Chart {...axis} y={36} w={width - 66} h={144} yDomain={[0, 5.4]} xTitle="confidence">
      {(px, py, box) => <>
        <rect x={px(cutoff)} y={box.top} width={box.right - px(cutoff)} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".12" />
        <path d={`M${px(cutoff)} ${box.top - 8}V${box.bottom}`} stroke={tone.limit} strokeWidth="2.6" />
        {[0.4, 0.8].map(confidence => right.filter(row => row.confidence === confidence).map((row, index) => <g key={index} opacity={confidence >= cutoff ? 1 : 0.6}>
          <Outcome x={px(confidence)} y={py(index + 0.5)} kind={row.correct ? 'pass' : 'fail'} r={11} />
        </g>))}
        <Note x={8} y={16} anchor="start">to a person: {10 - result.answered}</Note><Note x={width - 8} y={16} anchor="end" tone={tone.limit}>answered: {result.answered}</Note>
      </>}
    </Chart>}
  </Drawing>;
}

function ReliabilityPlot({ bins }) {
  return <Drawing height={228} maxWidth={560} label={'Calibration plot. ' + bins.map(bin => `At mean confidence ${bin.meanConfidence.toFixed(1)}, ${bin.correct} of ${bin.support} were right`).join('. ')}>
    {width => <Chart {...axis} y={34} w={width - 66} h={150} yDomain={[0, 1]} yTicks={[0, 0.5, 1]} xTitle="mean confidence in the bin" yTitle="share that was right">
      {(px, py) => <>
        <path d={`M${px(0)} ${py(0)}L${px(1)} ${py(1)}`} stroke={tone.truth} strokeWidth="2.2" strokeDasharray="6 4" />
        {bins.map(({ lower, meanConfidence, accuracy, correct, support }) => <g key={lower}>
          <path d={`M${px(meanConfidence)} ${py(meanConfidence)}V${py(accuracy)}`} stroke={tone.fail} strokeWidth="3.4" />
          <circle cx={px(meanConfidence)} cy={py(accuracy)} r="7" fill={tone.answer} stroke={c.plot} strokeWidth="1.5" />
          <Note x={px(meanConfidence) + 13} y={py(accuracy) + 14} anchor="start" mono>{correct}/{support}</Note>
        </g>)}
      </>}
    </Chart>}
  </Drawing>;
}

export default function CalibrationLab({ initialCutoff = 0.6 }) {
  const [cutoff, setCutoff] = useState(initialCutoff);
  const [set, setSet] = useState('recorded');
  const samples = calibrationSamples[set];
  const result = calibration(cutoff, samples);
  const { bins, brier, binGap, answered, errors, support, coverage, answeredError } = result;
  return <Bench>
    <PlotStage formula="answer if confidence ≥ cutoff" status={`${answered} of ${support} answered`} tone="signal">
      <AnswerStrip samples={samples} cutoff={cutoff} result={result} />
    </PlotStage>
    <ControlGroup title="Choose when to answer">
      <Slider name="Answer cutoff" value={cutoff} min={0} max={1} step={0.05} format={value => value.toFixed(2)} onChange={setCutoff} />
      <Segmented label="Outcomes" value={set} onChange={setSet} options={[['recorded', 'As recorded'], ['overconfident', 'Overconfident']]} />
    </ControlGroup>
    <PlotStage formula="all ten answers, in two bins" status={binGap < 1e-9 ? 'on the line' : 'overconfident'} tone={binGap < 1e-9 ? 'success' : 'danger'}>
      <ReliabilityPlot bins={bins} />
    </PlotStage>
    <Legend items={[['Right', tone.truth, 'marker'], ['Wrong', tone.fail, 'marker'], ['Cutoff', tone.limit], ['Confidence equals result', tone.truth, 'dashed']]} />
    <Result items={[
      ['Answer coverage', rate(coverage, answered, support)],
      ['Selective error', rate(answeredError, errors, answered)],
      ['Brier score', brier.toFixed(2)],
      ['Weighted bin gap', percent(binGap)],
    ]}>
      {answered === 0 ? 'No answers at this cutoff. Every request goes to a person, and selective error has nothing to divide by.'
        : `${answered === support ? 'All ten requests get' : 'Five requests get'} an answer, and ${errors} of the ${answered} answers ${errors === 1 ? 'is' : 'are'} wrong.`}
      {binGap < 1e-9 ? ' In both bins the share that was right equals the confidence.' : ' In both bins the result is 0.2 below the confidence, so the scores promise too much.'}
    </Result>
  </Bench>;
}
