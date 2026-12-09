import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { measurementAudit, motionEstimate } from './signal-model.js';
import './compression-labs.css';

const primary = 'var(--chart-primary)';
const secondary = 'var(--chart-secondary)';
const warning = 'var(--chart-warning)';
const points = (values, x, y) => values.map((value, i) => `${x(i)},${y(value)}`).join(' ');
const temperature = tenths => `${(tenths / 10).toFixed(1)} °C`;

export function MotionLab() {
  const [actualShift, setActualShift] = useState(2);
  const [predictedShift, setPredictedShift] = useState(0);
  const [occluded, setOccluded] = useState(false);
  const model = motionEstimate(actualShift, predictedShift, occluded);
  return <div className="compression-lab">
    <div className="compression-controls">
      <Slider name="Scene shift" value={actualShift} min={-4} max={4} format={value => `${value} pixels`} onChange={setActualShift} />
      <Slider name="Candidate shift" value={predictedShift} min={-4} max={4} format={value => `${value} pixels`} onChange={setPredictedShift} />
      <label className="lab-toggle"><input type="checkbox" checked={occluded} onChange={event => setOccluded(event.target.checked)} /> Occlude the middle sample</label>
    </div>
    <Metrics items={[
      ['Candidate residual magnitude sum', `${model.candidateScore} levels`],
      ['Best shift by matching error', `${model.best.shift} pixels`],
      ['Best residual magnitude sum', `${model.best.score} levels`],
    ]} />
    <Legend items={[['Target (solid)', secondary], ['Predictor (dashed)', primary]]} />
    <Axes responsive label="Current block and motion-compensated candidate"
      xLabel="Sample in block" yLabel="Grey level" xDomain={[0, 4]} yDomain={[0, 120]}
      xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 30, 60, 90, 120]}>
      {(x, y) => <>
        <polyline fill="none" stroke={secondary} strokeWidth="2" points={points(model.target, x, y)} />
        <polyline fill="none" stroke={primary} strokeWidth="2" strokeDasharray="5 4" points={points(model.candidate, x, y)} />
      </>}
    </Axes>
    <details>
      <summary>Inspect the residual and all candidate scores</summary>
      <div className="compression-table" tabIndex={0} role="region" aria-label="Motion search data tables">
        <table><caption>Block sample levels</caption>
          <thead><tr><th scope="col">Index</th><th scope="col">Target</th><th scope="col">Predictor</th><th scope="col">Residual</th></tr></thead>
          <tbody>{model.target.map((value, i) => <tr key={i}><th scope="row">{i}</th><td>{value}</td>
            <td>{model.candidate[i]}</td><td>{model.residuals[i]}</td></tr>)}</tbody>
        </table>
        <table><caption>Search results</caption>
          <thead><tr><th scope="col">Shift (pixels)</th><th scope="col">Magnitude sum (levels)</th></tr></thead>
          <tbody>{model.scores.map(({ shift, score }) => <tr key={shift}><th scope="row">{shift}</th><td>{score}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
    <p>A positive shift moves the scene right. The candidate samples the previous frame that many pixels to the left. A tied score selects the smallest candidate in this display. Neither vector bit cost nor residual bit cost is included.</p>
  </div>;
}

export function MeasurementLab() {
  const [step, setStep] = useState(1);
  const [threshold, setThreshold] = useState(216);
  const model = measurementAudit(step, threshold);
  return <div className="compression-lab">
    <div className="compression-controls">
      <Slider name="Temperature rounding step" value={step} min={1} max={10} format={temperature} onChange={setStep} />
      <Slider name="Alarm threshold" value={threshold} min={208} max={220} format={temperature} onChange={setThreshold} />
    </div>
    <Metrics items={[
      ['Changed alarm decisions', String(model.changedFlags)], ['Root mean square error', `${model.rmse.toFixed(3)} °C`],
      ['Maximum temperature error', `${model.maxError.toFixed(2)} °C`], ['Maximum slope change', `${model.maxSlopeChange.toFixed(2)} °C/s`],
    ]} />
    <Legend items={[['Original (solid)', secondary], ['Decoded (dashed)', primary], ['Alarm level (dotted)', warning]]} />
    <Axes responsive label="Temperature history, reconstructed readings and inclusive alarm threshold"
      xLabel="Time (s)" yLabel="Temperature (°C)" xDomain={[0, 11]} yDomain={[20, 23]}
      xTicks={[0, 2, 4, 6, 8, 10, 11]} yTicks={[20, 21, 22, 23]}>
      {(x, y) => <>
        <line x1={x(0)} x2={x(11)} y1={y(model.threshold)} y2={y(model.threshold)} stroke={warning} strokeWidth="2" strokeDasharray="2 4" />
        <polyline fill="none" stroke={secondary} strokeWidth="2" points={points(model.original, x, y)} />
        <polyline fill="none" stroke={primary} strokeWidth="2" strokeDasharray="5 4" points={points(model.reconstructed, x, y)} />
      </>}
    </Axes>
    <details>
      <summary>Inspect recorded values and alarm decisions</summary>
      <div className="compression-table" tabIndex={0} role="region" aria-label="Measurement audit table">
        <table><caption>One sample per second. An alarm is active at or above the threshold.</caption>
          <thead><tr><th scope="col">Time (s)</th><th scope="col">Original (°C)</th><th scope="col">Decoded (°C)</th>
            <th scope="col">Original alarm</th><th scope="col">Decoded alarm</th></tr></thead>
          <tbody>{model.original.map((value, i) => <tr key={i}><th scope="row">{i}</th><td>{value.toFixed(1)}</td>
            <td>{model.reconstructed[i].toFixed(1)}</td><td>{model.actualFlags[i] ? 'Yes' : 'No'}</td><td>{model.decodedFlags[i] ? 'Yes' : 'No'}</td></tr>)}</tbody>
        </table>
      </div>
    </details>
    <p>The sensor record uses discrete tenths of a degree. Rounding goes to the nearest uniform level with ties upward. The slope comparison uses adjacent samples, as a numerical diagnostic for this record.</p>
  </div>;
}
