import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  advisoryAgeLimit, candidateErrorLimit, evaluateDependencies, evaluateRollout,
  inspectFailure, schedulePipeline, serviceErrorLimit,
} from './models.js';
import './labs.css';

function Select({ name, value, onChange, options }) {
  return (
    <label className="delivery-select">
      <span>{name}</span>
      <select value={value} onChange={event => onChange(event.target.value)}>
        {options.map(([option, label]) => <option key={option} value={option}>{label}</option>)}
      </select>
    </label>
  );
}

export function PipelineLab({ initialMode = 'stages' }) {
  const [mode, setMode] = useState(initialMode);
  const [slots, setSlots] = useState(2);
  const result = schedulePipeline(mode, slots);
  const x = time => 88 + time * 9;
  const ticks = [0, 5, 10, 15, 20, 23];
  return (
    <div className="extra-lab delivery-lab">
      <div className="lab-controls">
        <Select name="Job ordering" value={mode} onChange={setMode}
          options={ [['stages', 'Stage barriers'], ['dag', 'Explicit dependencies']] } />
        <Slider name="Eligible runner slots" value={slots} onChange={setSlots} min={1} max={4} step={1}
          format={value => value + (value === 1 ? ' slot' : ' slots')} />
      </div>
      <svg className="delivery-timeline" viewBox="0 0 320 164" role="img"
        aria-label={'Job schedule in minutes. ' + result.jobs.map(job => job.id + ' from ' + job.start + ' to ' + job.finish).join('. ')}>
        {ticks.map(tick => (
          <g key={tick}>
            <line x1={x(tick)} x2={x(tick)} y1="8" y2="125" stroke="var(--muted)" opacity=".35" />
            <text x={x(tick)} y="141" textAnchor="middle" fill="var(--text)" fontSize="11">{tick}</text>
          </g>
        ))}
        {result.jobs.map(({ id, start, finish }, index) => (
          <g key={id}>
            <text x="6" y={22 + index * 23} fill="var(--text)" fontSize="13">{id}</text>
            <rect x={x(start)} y={10 + index * 23} width={x(finish) - x(start)} height="15" rx="3"
              fill={id === 'Package' ? 'var(--green)' : 'var(--accent)'} />
          </g>
        ))}
        <text x="190" y="157" textAnchor="middle" fill="var(--text)" fontSize="11">Elapsed time (min)</text>
      </svg>
      <div aria-live="polite"><Metrics items={[
        ['Elapsed', result.elapsed + ' min'],
        ['Critical-path bound', result.bound + ' min'],
      ]} /></div>
      <p className="lab-caption">Every job uses one identical slot. Ready jobs start in the order shown when slots open. The model omits outside queuing, retries and transfer time.</p>
    </div>
  );
}

export function DependencyLab({ initialAge = 2, showAdvisoryAge = true }) {
  const [connected, setConnected] = useState(false);
  const [warmCache, setWarmCache] = useState(false);
  const [completeMirror, setCompleteMirror] = useState(true);
  const [advisoryAge, setAdvisoryAge] = useState(initialAge);
  const result = evaluateDependencies({ connected, warmCache, completeMirror, advisoryAge });
  return (
    <div className="extra-lab delivery-lab">
      <div className="lab-controls">
        <label><input type="checkbox" checked={connected} onChange={event => setConnected(event.target.checked)} /> Approved upstream is reachable</label>
        <label><input type="checkbox" checked={completeMirror} onChange={event => setCompleteMirror(event.target.checked)} /> Mirror has all locked inputs</label>
        <label><input type="checkbox" checked={warmCache} onChange={event => setWarmCache(event.target.checked)} /> Warm download cache</label>
        {showAdvisoryAge && <Slider name="Advisory data age" value={advisoryAge} onChange={setAdvisoryAge} min={0} max={14} step={1}
          format={value => value + (value === 1 ? ' day' : ' days')} />}
      </div>
      <div aria-live="polite"><Metrics items={[
        ['Input source', result.input], ['Retrieval time', result.seconds === null ? 'Unavailable' : result.seconds + ' s'],
        ['Decision', !showAdvisoryAge && result.seconds !== null ? 'Build inputs available' : result.decision],
      ]} /></div>
      <p className="lab-caption">The model assumes exact locked versions and verified package identities. The cache speeds mirror retrieval and cannot supply an input the approved mirror lacks. {showAdvisoryAge && <> The exercise holds promotion when advisory data exceeds {advisoryAgeLimit} days.</>}</p>
    </div>
  );
}

function gateResult(breach) {
  return breach ? 'Limit exceeded' : 'Within limit';
}

export function DeploymentLab() {
  const [traffic, setTraffic] = useState(10);
  const [candidateError, setCandidateError] = useState(2);
  const [compatible, setCompatible] = useState(true);
  const [rollbackRequested, setRollbackRequested] = useState(false);
  const result = evaluateRollout({ traffic, candidateError, compatible, rollbackRequested });
  return (
    <div className="extra-lab delivery-lab">
      <div className="lab-controls">
        <Slider name="Canary traffic share" value={traffic} onChange={setTraffic} min={0} max={100} step={5}
          format={value => value + '%'} />
        <Slider name="Candidate error rate" value={candidateError} onChange={setCandidateError} min={0} max={20} step={0.5}
          format={value => value + '%'} />
        <label><input type="checkbox" checked={compatible} onChange={event => setCompatible(event.target.checked)} /> Previous image safely reads and writes current state</label>
        <label><input type="checkbox" checked={rollbackRequested} onChange={event => setRollbackRequested(event.target.checked)} /> Evaluate rollback request</label>
      </div>
      <div aria-live="polite"><Metrics items={[
        ['Proposed mixed error rate', result.mixedError.toFixed(2) + '%'],
        ['Candidate gate', traffic === 0 ? 'No candidate traffic' : gateResult(result.candidateBreach)],
        ['Service gate', gateResult(result.serviceBreach)],
        ['Decision', !showAdvisoryAge && result.seconds !== null ? 'Build inputs available' : result.decision],
      ]} /></div>
      <p className="lab-caption">The previous image has a constant 0.5% error rate. The candidate limit is {candidateErrorLimit}% and the service limit is {serviceErrorLimit}%. The model uses fixed rates and assumes rollback is authorised. It evaluates eligibility without changing the running service. The proposed error mix describes the selected traffic before any rollback.</p>
    </div>
  );
}

const incidentCases = [
  ['connectivity', 'Case A'], ['input', 'Case B'], ['admission', 'Case C'], ['state', 'Case D'],
];
const evidenceLayers = [['0', 'Observation only'], ['1', 'Add build'], ['2', 'Add admission'], ['3', 'Add runtime']];

export function FailureLab() {
  const [fault, setFault] = useState('connectivity');
  const [layers, setLayers] = useState(0);
  const result = inspectFailure(fault, layers);
  return (
    <div className="extra-lab delivery-lab">
      <div className="lab-controls">
        <Select name="Incident case" value={fault} options={incidentCases} onChange={value => {
          setFault(value);
          setLayers(0);
        }} />
        <Select name="Evidence level" value={String(layers)} options={evidenceLayers}
          onChange={value => setLayers(Number(value))} />
      </div>
      <div aria-live="polite">
        <p>{result.observation}</p>
        {result.records.length > 0 && <ol className="delivery-records">
          {result.records.map(record => <li key={record}>{record}</li>)}
        </ol>}
        {result.boundary ? <>
          <p><strong>First failed boundary</strong> · {result.boundary}</p>
          <p>{result.confirmation}</p>
        </> : <p>The visible evidence does not localise the fault.</p>}
      </div>
      <p className="lab-caption">Each case contains exactly one fault and all relevant evidence exists. Find the first failed boundary before choosing how to recover.</p>
    </div>
  );
}
