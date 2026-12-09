import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  baseline, effectiveness, events, failureRate, faultModels, followUps, interval, minimalSets,
  orderRelation, replayBuild, replaySteps, stationSamples,
} from './models.js';
import './analysis-labs.css';

const rateText = value => fixed(value, 2) + '%';
const stateText = value => value ? 'Active' : 'Inactive';
const timeText = value => value + ' s';

function CaseSelect({ name, value, entries, onChange }) {
  return <label className="lab-control extra-control"><span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {Object.entries(entries).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
    </select>
  </label>;
}

function EvidenceTable({ title, columns, rows }) {
  return <details className="rca-disclosure">
    <summary>{title}</summary>
    <div className="rca-table" role="region" aria-label={title} tabIndex={0}>
      <table>
        <caption>{title}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([heading, ...values]) => <tr key={heading}>
          <th scope="row">{heading}</th>{values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function TimelineLab() {
  const [bound, setBound] = useState(4);
  const observed = events.map(event => ({ ...event, bounds: interval(event.time, bound) }));
  const [ingress, worker, receipt] = observed;
  const firstRelation = orderRelation(ingress.bounds, worker.bounds);
  const lastRelation = orderRelation(worker.bounds, receipt.bounds);
  return <div className="rca-lab">
    <Slider name="Bound per clock" min={0} max={6} value={bound} format={timeText} onChange={setBound} />
    <div role="status">
      <Metrics items={[[ 'A to B', firstRelation ], [ 'B to C', lastRelation ]]} />
    </div>
    <Legend items={[[ 'Circle · reported time', color.teal ], ['Bar · possible interval', color.lime]]} />
    <Axes responsive label="Time records A through C with a horizontal bar for each possible interval and a circle at each reported time."
      xLabel="Time on reference scale (s)" yLabel="Record" xTicks={[5, 10, 15, 20, 25, 30, 35]} compactXTicks={[5, 15, 25, 35]}
      yTicks={[]} xDomain={[5, 38]} yDomain={[0.4, 3.6]}>
      {(x, y) => observed.map(({ id, time, bounds: [start, end] }, index) => {
        const lineY = y(3 - index);
        return <g key={id}>
          <text x={x(5) - 10} y={lineY + 4} textAnchor="end">{id}</text>
          <line x1={x(start)} x2={x(end)} y1={lineY} y2={lineY} stroke={color.lime} strokeWidth="4" />
          {[start, end].map((limit, side) => <line key={side} x1={x(limit)} x2={x(limit)} y1={lineY - 8} y2={lineY + 8}
            stroke={color.lime} strokeWidth="2" />)}
          <circle cx={x(time)} cy={lineY} r="5" fill="var(--plot)" stroke={color.teal} strokeWidth="2.5" />
        </g>;
      })}
    </Axes>
    <EvidenceTable title="Inspect timestamp evidence" columns={['Record', 'Reported', 'Possible interval', 'Observation']}
      rows={observed.map(({ id, label, time, bounds, evidence }) => [id + ' · ' + label, timeText(time), bounds.join('–') + ' s', evidence])} />
  </div>;
}

export function FaultTreeLab() {
  const [key, setKey] = useState('report');
  const [conditions, setConditions] = useState({});
  const model = faultModels[key];
  const active = Boolean(model.active(conditions));
  const minSets = minimalSets(model);
  return <div className="rca-lab">
    <CaseSelect name="Fault model" value={key} entries={faultModels} onChange={value => {
      setKey(value);
      setConditions({});
    }} />
    <fieldset className="rca-conditions"><legend>Contributing conditions</legend>
      {Object.entries(model.names).map(([id, title]) => <label key={id}>
        <input type="checkbox" checked={conditions[id] ?? false}
          onChange={event => setConditions({ ...conditions, [id]: event.target.checked })} />
        <span>{id} · {title}</span>
      </label>)}
    </fieldset>
    <div role="status">
      <Metrics items={[[ 'Top event', stateText(active) ], ['Gate rule', model.expression]]} />
    </div>
    <ul className="rca-state">{model.detail(conditions).map(([name, triggered]) =>
      <li key={name}><span>{name}</span><strong>{stateText(triggered)}</strong></li>)}</ul>
    <EvidenceTable title="Inspect minimal sufficient sets" columns={['Conditions', 'Meaning']}
      rows={minSets.map(set => [set.join(' + '), set.map(id => model.names[id]).join(' and ')])} />
  </div>;
}

export function ReplayLab() {
  const [step, setStep] = useState(1);
  const [order, setOrder] = useState('a');
  const entry = replaySteps[step - 1];
  const samples = order === 'b' ? stationSamples.toReversed() : stationSamples;
  const rows = entry.parser ? replayBuild(samples, entry) : [];
  const reverseCombined = step === 1 && order === 'b';
  const prediction = reverseCombined ? 'The day-only key predicts both displayed values will now be 31.' : entry.prediction;
  const finding = reverseCombined ? 'The order switch moves the wrong value to A. Its hit returns the payload filled by B.' : entry.finding;
  return <div className="rca-lab">
    <div className="rca-controls">
      <Slider name="Replay stage" min={1} max={replaySteps.length} value={step} onChange={setStep}
        format={value => value + ' · ' + replaySteps[value - 1].title} />
      <CaseSelect name="Station sequence" value={order} entries={{ a: { label: 'A then B' }, b: { label: 'B then A' } }} onChange={setOrder} />
    </div>
    <dl className="rca-inference" aria-live="polite">
      <div><dt>Evidence ID</dt><dd>{entry.id}{entry.parser && ` · ${entry.parser} · ${entry.key} · cold cache`}</dd></div>
      <div><dt>Prediction</dt><dd>{prediction}</dd></div>
      <div><dt>Finding</dt><dd>{finding}</dd></div>
    </dl>
    {entry.parser
      ? <EvidenceTable title="Inspect the lookup trace" columns={['Station', 'Source ID', 'Raw text', 'Parsed (µg/L)', 'Key', 'Lookup', 'Output (µg/L)', 'Payload station']}
        rows={rows.map(({ station, record, raw, input, key, hit, output, source }) => [station, record, raw, input, key, hit ? 'Hit' : 'Fill', output, source])} />
      : <EvidenceTable title="Inspect the source inventory" columns={['Station', 'Date', 'Accepted value (µg/L)', 'Source ID']}
        rows={samples.map(({ station, date, value, id }) => [station, date, value, id])} />}
    {entry.parser && <Metrics items={rows.map(({ station, output }) => ['Station ' + station + ' output', output + ' µg/L'])} />}
  </div>;
}

export function EffectivenessLab() {
  const [key, setKey] = useState('matched');
  const [ceiling, setCeiling] = useState(1);
  const followUp = followUps[key];
  const result = effectiveness(followUp, ceiling);
  const baseRate = failureRate(baseline);
  const samples = [baseline, followUp];
  return <div className="rca-lab">
    <div className="rca-controls">
      <CaseSelect name="Follow-up window" value={key} entries={followUps} onChange={setKey} />
      <Slider name="Maximum observed rate" min={0.25} max={2.5} step={0.05} value={ceiling} format={rateText} onChange={setCeiling} />
    </div>
    <div role="status">
      <Metrics items={[[ 'Observed follow-up rate', rateText(result.rate) ], ['Follow-up runs', followUp.runs.toLocaleString('en-US')],
        [ 'Follow-up criteria', result.passes ? 'Met in this comparison' : 'Open' ]]} />
      {result.reasons.length > 0 && <ul className="rca-reasons">{result.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>}
    </div>
    <Legend items={[[ 'Solid · observed rates', color.lime ], ['Dashed · rate ceiling', color.amber]]} />
    <Axes responsive label={`Baseline ${rateText(baseRate)}. Selected follow-up ${rateText(result.rate)}. Ceiling ${rateText(ceiling)}.`}
      xLabel="Observation window" yLabel="Observed failures (%)" xTicks={[]} yTicks={[0, 0.5, 1, 1.5, 2, 2.5]}
      xDomain={[0, 3]} yDomain={[0, 2.6]}>
      {(x, y) => <>
        <line x1={x(0)} x2={x(3)} y1={y(ceiling)} y2={y(ceiling)}
          stroke={color.amber} strokeWidth="2.5" strokeDasharray="5 5" />
        {samples.map((sample, index) => {
          const position = index + 1;
          const rate = failureRate(sample);
          return <g key={sample.label}>
            {rate === 0 ? <circle cx={x(position)} cy={y(0)} r="5" fill="var(--plot)" stroke={color.lime} strokeWidth="2" />
              : <rect x={x(position - 0.24)} y={y(rate)} width={x(position + 0.24) - x(position - 0.24)}
                height={y(0) - y(rate)} fill={color.lime} />}
            <text x={x(position)} y={248} textAnchor="middle">{index ? 'Follow-up' : 'Baseline'}</text>
          </g>;
        })}
      </>}
    </Axes>
    <EvidenceTable title="Inspect comparison denominators" columns={['Window', 'Failures', 'Eligible runs', 'Rate', 'Workload', 'Evidence ID']}
      rows={samples.map(sample => [sample.label, sample.failures, sample.runs, rateText(failureRate(sample)),
        sample === baseline ? 'Reference' : sample.matched ? 'Matched' : 'Changed', sample.id])} />
  </div>;
}
