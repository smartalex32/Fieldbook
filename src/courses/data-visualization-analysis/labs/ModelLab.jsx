import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger, Select } from '../../../components/lab/SystemPlot.jsx';
import { Chart, Line, Mark, Note, tone } from '../parts.jsx';
import { Bench, Result, signed } from './bench.jsx';
import { errorsAtCalmShare } from './evidence-models.js';
import { compareForecasts, intervalHalfWidth } from './models.js';

const cases = [1, 2, 3, 4, 5, 6, 7, 8];
const metric = value => value.toFixed(2) + ' K';
const criterionK = 0.5;
const modelTone = { baseline: tone.reference, candidate: tone.model };
const terrainFrame = { xDomain: [0.4, 8.6], xTicks: cases, xTitle: 'case never used for fitting' };

function WhiskerDrawing({ rows, halfWidthK, target }) {
  return <Drawing height={266} maxWidth={620} label={`Eight forecasts with ${target} intervals of plus or minus ${halfWidthK.toFixed(2)} kelvin, and the eight observed temperatures.`}>
    {width => <Chart x={42} w={width - 58} h={188} {...terrainFrame} yDomain={[9, 36]} yTicks={[10, 15, 20, 25, 30, 35]} yTitle="temperature (°C)">
      {(px, py) => rows.map(({ id, caseNumber, observedC, estimateC }) => {
        const x = px(caseNumber) - 4;
        const [top, bottom] = [py(estimateC + halfWidthK), py(estimateC - halfWidthK)];
        return <g key={id}><rect x={x - 6} y={top} width="12" height={bottom - top} fill={tone.limit} fillOpacity=".22" /><path d={`M${x - 6} ${top}h12M${x} ${top}V${bottom}m-6 0h12`} stroke={tone.limit} strokeWidth="2" fill="none" />
          <Cross x={x} y={py(estimateC)} size={4.5} tone={tone.model} /><Mark x={x + 10} y={py(observedC)} /></g>;
      })}
    </Chart>}
  </Drawing>;
}

function WidthDrawing({ noiseK, target }) {
  const rows = [['mean', 'mean of many readings'], ['prediction', 'one new reading']].map(([id, text]) => ({ id, text, half: intervalHalfWidth(noiseK, id) }));
  return <Drawing height={166} maxWidth={620} label={rows.map(({ text, half }) => `${text}: plus or minus ${half.toFixed(2)} kelvin`).join('. ')}>
    {width => <Chart x={16} y={12} w={width - 32} h={104} xDomain={[-7.5, 7.5]} yDomain={[0, 2]} xTicks={[-6, -3, 0, 3, 6]} xTitle="distance from the forecast (K)">
      {(px, py) => <><path d={`M${px(0)} ${py(0)}V${py(2)}`} stroke={c.axis} strokeDasharray="3 4" />{rows.map(({ id, text, half }, index) => {
        const y = 48 + index * 48;
        const chosen = id === target;
        return <g key={id}><rect x={px(-half)} y={y - 8} width={px(half) - px(-half)} height="16" rx="2" fill={tone.limit} fillOpacity={chosen ? 0.4 : 0.08} stroke={tone.limit} strokeWidth={chosen ? 2.4 : 1.2} />
          <Note x={px(0)} y={y - 15} weight={chosen ? 700 : 550}>{text}: ±{half.toFixed(2)} K</Note></g>;
      })}</>}
    </Chart>}
  </Drawing>;
}

function IntervalLab() {
  const [target, setTarget] = useState('mean');
  const [noiseK, setNoiseK] = useState(1.5);
  const halfWidthK = intervalHalfWidth(noiseK, target);
  const { rows, inside } = compareForecasts('candidate', 'All', halfWidthK);
  const prediction = target === 'prediction';
  return <Bench>
    <PlotStage formula="forecast with its interval, and what was observed" status={'±' + metric(halfWidthK)}><WhiskerDrawing rows={rows} halfWidthK={halfWidthK} target={target} /></PlotStage>
    <Legend items={[['Forecast', tone.model, 'marker'], ['95% interval', tone.limit], ['Observed later', tone.data, 'marker']]} />
    <PlotStage formula="how wide each interval is"><WidthDrawing noiseK={noiseK} target={target} /></PlotStage>
    <ControlGroup title="Interval">
      <Select name="Interval target" value={target} onChange={setTarget} options={[['mean', 'Mean interval'], ['prediction', 'Prediction interval']]} />
      <Slider name="Assumed noise" value={noiseK} min={0} max={3} step={0.25} format={metric} onChange={setNoiseK} />
    </ControlGroup>
    <Result items={[['95% half-width', metric(halfWidthK)], ['Calibration errors used', 4], ...(prediction ? [['Observed values inside prediction interval', inside + ' / ' + rows.length]] : [])]}>
      {noiseK === 0 ? 'Without noise both intervals shrink to nothing. The dots still miss the forecasts, so assuming no noise is clearly wrong here.'
        : prediction ? `This interval is meant to catch single new readings. ${inside === 8 ? 'All eight dots lie inside.' : `${8 - inside} of the 8 dots lie outside, ${8 - inside > 1 ? 'more than a 95% interval should miss, so the assumed noise looks too small' : 'which can happen by chance'}.`}`
          : 'This interval is about the mean of many readings. Single dots may lie outside it, and that is not a failure.'}
    </Result>
  </Bench>;
}

function ResidualDrawing({ model, regime }) {
  const { rows } = compareForecasts(model, 'All', 0);
  return <Drawing height={246} maxWidth={620} label={`Residuals of the ${model}: ${rows.map(row => `case ${row.caseNumber} ${row.residualK} K`).join(', ')}.`}>
    {width => <Chart x={42} w={width - 58} h={168} {...terrainFrame} yDomain={[-5, 5]} yTicks={[-4, -2, 0, 2, 4]} yTitle="observed − forecast (K)">
      {(px, py, box) => <>
        <path d={`M${px(4.5)} ${box.top}V${box.bottom}`} stroke={c.axis} strokeDasharray="3 4" /><path d={`M${box.left} ${py(0)}H${box.right}`} stroke={c.ink} strokeWidth="1.6" />
        <Note x={px(2.5)} y={box.top + 12} tone={c.muted}>calm</Note><Note x={px(6.5)} y={box.top + 12} tone={c.muted}>windy</Note>
        {rows.map(row => {
          const used = regime === 'All' || row.regime === regime;
          return <g key={row.id}><path d={`M${px(row.caseNumber)} ${py(0)}V${py(row.residualK)}`} stroke={modelTone[model]} strokeWidth={used ? 4 : 1.2} strokeDasharray={used ? undefined : '3 3'} /><Mark x={px(row.caseNumber)} y={py(row.residualK)} r={used ? 6 : 4} shape={used ? 'dot' : 'ring'} tone={modelTone[model]} /></g>;
        })}
      </>}
    </Chart>}
  </Drawing>;
}

function ShareDrawing({ sharePercent }) {
  const line = key => [0, 100].map(percent => [percent, errorsAtCalmShare(percent / 100)[key]]);
  const here = errorsAtCalmShare(sharePercent / 100);
  return <Drawing height={252} maxWidth={620} label={`With ${sharePercent} percent calm cases the baseline error is ${here.baselineK.toFixed(2)} and the candidate error ${here.candidateK.toFixed(2)} kelvin.`}>
    {width => <Chart x={42} w={width - 62} h={172} xDomain={[0, 100]} yDomain={[0, 4.4]} yTicks={[0, 1, 2, 3, 4]} xTicks={[[0, '0%'], [50, '50%'], [100, '100%']]} xTitle="share of calm cases" yTitle="mean absolute error (K)">
      {(px, py, box) => <>
        <rect x={box.left} y={box.top} width={px(62.5) - box.left} height={box.bottom - box.top} fill={tone.limit} fillOpacity=".12" /><Note x={px(4)} y={box.bottom - 8} anchor="start" tone={tone.limit}>better by {criterionK} K or more</Note>
        <Line points={line('baselineK')} px={px} py={py} tone={tone.reference} /><Line points={line('candidateK')} px={px} py={py} tone={tone.model} width={3} />
        <path d={`M${px(sharePercent)} ${py(here.baselineK)}V${py(here.candidateK)}`} stroke={here.improvementK >= 0 ? c.ink : tone.stop} strokeWidth="4" />
        <Mark x={px(sharePercent)} y={py(here.baselineK)} r={6} tone={tone.reference} /><Mark x={px(sharePercent)} y={py(here.candidateK)} r={6} tone={tone.model} />
      </>}
    </Chart>}
  </Drawing>;
}

function CompareLab() {
  const [model, setModel] = useState('candidate');
  const [regime, setRegime] = useState('All');
  const [sharePercent, setSharePercent] = useState(50);
  const { rows, maeK, biasK } = compareForecasts(model, regime, 0);
  const { improvementK } = errorsAtCalmShare(sharePercent / 100);
  const amount = Math.abs(improvementK).toFixed(1) + ' K';
  return <Bench>
    <PlotStage formula={`${model}, ${regime === 'All' ? 'all 8 cases' : `4 ${regime.toLowerCase()} cases`}`} status={'mean absolute error ' + metric(maeK)}><ResidualDrawing model={model} regime={regime} /></PlotStage>
    <ControlGroup title="Look at the errors">
      <Segmented label="Forecast" value={model} onChange={setModel} options={[['baseline', 'Baseline'], ['candidate', 'Candidate']]} />
      <Segmented label="Cases" value={regime} onChange={setRegime} options={['All', 'Calm', 'Windy'].map(name => [name, name])} />
    </ControlGroup>
    <PlotStage formula="if future weather has another mix" status={improvementK > 0 ? `candidate better by ${amount}` : improvementK === 0 ? 'no difference' : `candidate worse by ${amount}`} tone={improvementK >= criterionK ? 'success' : improvementK >= 0 ? 'signal' : 'danger'}><ShareDrawing sharePercent={sharePercent} /></PlotStage>
    <Legend items={[['Baseline', tone.reference], ['Candidate', tone.model]]} />
    <ControlGroup title="Change the mix"><Slider name="Calm cases in future" value={sharePercent} min={0} max={100} step={5} format={value => value + '%'} onChange={setSharePercent} /></ControlGroup>
    <Result items={[['Mean absolute error, shown cases', metric(maeK)], ['Mean residual, shown cases', metric(biasK)], ['Baseline − candidate at this mix', signed(improvementK) + ' K']]}>
      {regime === 'All' ? `Over all eight cases the ${model} misses by ${maeK.toFixed(1)} K on average.` : `In ${regime.toLowerCase()} cases the ${model} misses by ${maeK.toFixed(0)} K every time.`} Highs and lows cancel, so its mean residual is 0 K and hides these errors.
      {' '}{improvementK >= criterionK ? `With ${sharePercent}% calm cases the candidate saves ${amount}, enough for the ${criterionK} K criterion.` : improvementK > 0 ? `With ${sharePercent}% calm cases the candidate saves only ${amount}, less than the ${criterionK} K criterion.` : improvementK === 0 ? 'At 75% calm cases the advantage is gone.' : `With ${sharePercent}% calm cases the candidate is worse by ${amount}.`}
    </Result>
    <Ledger label="Read case values and residuals" columns={['Case', 'Station', 'Wind', 'Observed (°C)', 'Forecast (°C)', 'Residual (K)']} rows={rows.map(row => [row.caseNumber, row.station, row.regime.toLowerCase(), row.observedC, row.estimateC, signed(row.residualK, 0)])} />
  </Bench>;
}

export default function ModelLab({ focus }) {
  return focus === 'compare' ? <CompareLab /> : <IntervalLab />;
}
