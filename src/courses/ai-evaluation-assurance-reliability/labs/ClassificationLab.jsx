import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Choice, Table, rate } from './Parts.jsx';
import { classification } from './metrics.js';

const slices = [['all', 'All tasks'], ['routine', 'Routine'], ['changed', 'Changed conditions'], ['empty', 'Empty slice']];

export default function ClassificationLab({ initialThreshold = 0.7, initialSlice = 'all' }) {
  const [slice, setSlice] = useState(slices.some(([id]) => id === initialSlice) ? initialSlice : 'all');
  const [threshold, setThreshold] = useState(Number.isFinite(initialThreshold) && initialThreshold >= 0 && initialThreshold <= 1 ? initialThreshold : 0.7);
  const { tp, fp, fn, tn, support, precision, recall, f1, accuracy } = classification(slice, threshold);
  return <div className="evaluation-lab">
    <div className="evaluation-controls">
      <Slider name="Review threshold" value={threshold} min={0} max={1} step={0.05}
        format={value => value.toFixed(2)} onChange={setThreshold} />
      <Choice label="Task slice" options={slices} value={slice} onChange={setSlice} />
    </div>
    <Metrics items={[
      ['Support', support + ' scored tasks'],
      ['Precision', rate(precision, tp, tp + fp)],
      ['Recall', rate(recall, tp, tp + fn)],
      ['F1', rate(f1, 2 * tp, 2 * tp + fp + fn)],
      ['Accuracy', rate(accuracy, tp + tn, support)],
    ]} />
    <Table title="Confusion matrix" columns={['Prediction', 'Reference needs review', 'Reference self-service', 'Total']}
      rows={[
        ['Send to review', tp + ' true positive', fp + ' false positive', tp + fp],
        ['Self-service', fn + ' false negative', tn + ' true negative', fn + tn],
        ['Total', tp + fn, fp + tn, support],
      ]} />
    {support === 0
      ? <p role="status">Empty slice. There are no scored tasks behind these rates.</p>
      : <p className="evaluation-interpretation">Scores at or above the threshold are sent to review. The matrix reuses the same fixed synthetic observations at each threshold. Counts in the two slices represent different task mixtures.</p>}
  </div>;
}
