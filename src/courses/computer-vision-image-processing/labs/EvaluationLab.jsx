import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { decimal } from './Controls.jsx';
import { operatingPoint, predictionBoxes, rankDetections, referenceBoxes } from './evaluation-model.js';

export default function EvaluationLab({ initialConfidence = 0.7, initialIou = 0.5 }) {
  const [confidence, setConfidence] = useState(initialConfidence);
  const [iou, setIou] = useState(initialIou);
  const { points, ap } = rankDetections(predictionBoxes, referenceBoxes, iou);
  const operating = operatingPoint(points, referenceBoxes.length, confidence);
  const confidenceFormat = value => value.toFixed(2) + ' (unitless)';
  return <div className="extra-lab">
    <Slider name="Confidence cutoff" value={confidence} min={0} max={1} step={0.01}
      format={confidenceFormat} onChange={setConfidence} />
    <Slider name="Minimum box IoU" value={iou} min={0.1} max={1} step={0.05}
      format={confidenceFormat} onChange={setIou} />
    <Metrics items={[
      ['True positives', operating.truePositive], ['False positives', operating.falsePositive],
      ['Missed objects', operating.falseNegative], ['Precision', decimal(operating.precision, '', 3)],
      ['Recall', decimal(operating.recall, '', 3)], ['Ranking AP', decimal(ap, '', 3)],
    ]} />
    <Axes responsive label="Precision and recall at each ranked detection score, with current confidence cutoff"
      xLabel="Confidence cutoff (unitless)" yLabel="Metric (unitless)"
      xDomain={[0, 1]} yDomain={[0, 1.05]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.5, 1]}>
      {(x, y, top, bottom) => <>
        <line x1={x(confidence)} x2={x(confidence)} y1={top} y2={bottom}
          stroke={color.muted} strokeWidth="1.5" strokeDasharray="3 3" />
        <polyline points={points.map(point => x(point.score) + ',' + y(point.precision)).join(' ')}
          fill="none" stroke={color.lime} strokeWidth="2" />
        <polyline points={points.map(point => x(point.score) + ',' + y(point.recall)).join(' ')}
          fill="none" stroke={color.teal} strokeWidth="2" strokeDasharray="6 4" />
        {points.map(point => <g key={point.score}>
          <circle cx={x(point.score)} cy={y(point.precision)} r="5" fill="var(--plot)" stroke={color.lime} strokeWidth="2" />
          <rect x={x(point.score) - 2.5} y={y(point.recall) - 2.5} width="5" height="5" fill={color.teal} />
        </g>)}
      </>}
    </Axes>
    <Legend items={ [['Precision (circles)', color.lime], ['Recall (squares)', color.teal], ['Current cutoff', color.muted]] } />
    <p className="lab-caption">Four predictions compete for two reference boxes. The points mark distinct detection scores. Lines connect them for reading order. Teaching AP averages precision at true-positive ranks over both references. The cutoff affects operating counts, and AP always uses the full ranking.</p>
  </div>;
}
