import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Table, percent, rate } from './Parts.jsx';
import { calibration } from './metrics.js';

export default function CalibrationLab({ initialCutoff = 0.6 }) {
  const [cutoff, setCutoff] = useState(Number.isFinite(initialCutoff) && initialCutoff >= 0 && initialCutoff <= 1 ? initialCutoff : 0.6);
  const { bins, brier, binGap, answered, errors, support, coverage, answeredError } = calibration(cutoff);

  return <div className="evaluation-lab">
    <Slider name="Answer cutoff" value={cutoff} min={0} max={1} step={0.05}
      format={value => value.toFixed(2)} onChange={setCutoff} />
    <Metrics items={[
      ['Answer coverage', rate(coverage, answered, support)],
      ['Selective error', rate(answeredError, errors, answered)],
      ['Brier score', brier.toFixed(2)],
      ['Weighted bin gap', percent(binGap)],
    ]} />
    {answered === 0 && <p role="status">No answers at this cutoff. There is no denominator for selective error.</p>}
    <Axes label="Calibration plot showing two observed bins on the line of equal confidence and accuracy"
      xLabel="Mean confidence" yLabel="Observed accuracy"
      xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xDomain={[0, 1]} yDomain={[0, 1]} responsive>
      {(x, y) => <>
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke="var(--chart-axis)" strokeWidth="2" />
        {bins.map(bin => <circle key={bin.lower} cx={x(bin.meanConfidence)} cy={y(bin.accuracy)} r="6"
          fill={color.lime} stroke="var(--plot)" strokeWidth="2" />)}
      </>}
    </Axes>
    <div className="evaluation-key" aria-hidden="true">
      <span><i className="evaluation-line" /> Equal confidence and accuracy</span>
      <span><i className="evaluation-dot" /> Observed bin</span>
    </div>
    <Table title="Calibration data" columns={['Score bin', 'Support', 'Mean confidence', 'Observed accuracy']}
      rows={bins.map(bin => [
        bin.lower === 0 ? '0 to below 0.5' : '0.5 to 1',
        bin.support, bin.meanConfidence.toFixed(2), rate(bin.accuracy, bin.correct, bin.support),
      ])} />
    <p className="evaluation-interpretation">Both recorded bins lie on the equality line. The answer cutoff changes which saved responses are counted as answered. It leaves the ten observations in the reliability table fixed. These two small synthetic bins give limited evidence about future cases.</p>
  </div>;
}
