import React, { useState } from 'react';
import { Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { replayRequest, scenarios } from '../capstone/station-model.mjs';

function DependencyGraph({ selected, trace }) {
  const node = selected === 'database' ? 'database' : ['metadata', 'handler'].includes(selected) ? 'metadata' : 'api';
  const downstream = [
    { key: 'database', label: 'Readings DB', x: 8, curve: 'M150 47v20H67v15m-4-4 4 4 4-4' },
    { key: 'metadata', label: 'Metadata', x: 172, curve: 'M150 47v20h81v15m-4-4 4 4 4-4' },
  ];
  const accent = key => node === key ? color.lime : color.muted;

  return <figure className="lab-figure">
    <svg viewBox="0 0 300 140" role="img"
      aria-label={`Reading API calls database and metadata. Selected component: ${node}.`}
      style={{ display: 'block', width: '100%', maxWidth: 480, height: 'auto', margin: 'auto' }}>
      <rect x="91" y="10" width="118" height="37" rx="5" fill="var(--panel)" stroke={accent('api')} strokeWidth="2" />
      <text x="150" y="34" textAnchor="middle" fontSize="17" fill="var(--text)">Reading API</text>
      {downstream.map(({ key, label, x, curve }) => <g key={key}>
        <path d={curve} fill="none" stroke={accent(key)} strokeWidth="2" />
        <rect x={x} y="84" width="118" height="38" rx="5" fill="var(--panel)" stroke={accent(key)} strokeWidth="2" />
        <text x={x + 59} y="107" textAnchor="middle" fontSize="16" fill="var(--text)">{label}</text>
        {key === trace.criticalPath[1] && <text x={x + 59} y="137" textAnchor="middle" fontSize="12" fill="var(--text)">LATER BRANCH</text>}
      </g>)}
    </svg>
  </figure>;
}

export default function TraceLab({ initialScenario = 'baseline' }) {
  const [scenario, setScenario] = useState(initialScenario);
  const [mitigated, setMitigated] = useState(false);
  const [selected, setSelected] = useState('api');
  const trace = replayRequest(scenario, 0, mitigated);
  const active = trace.spans.find(span => span.key === selected);
  const parent = trace.spans.find(span => span.key === active.parent);
  const correlated = trace.event.spanId === active.spanId;
  const scale = Math.ceil(trace.elapsedMs / 50) * 50;

  return <>
    <div className="lab-controls">
      <label className="lab-control">
        <span>Scenario</span>
        <select value={scenario} onChange={event => setScenario(event.target.value)}>
          {Object.entries(scenarios).map(([key, name]) => <option value={key} key={key}>{name}</option>)}
        </select>
      </label>
      <label className="lab-toggle">
        <input type="checkbox" checked={mitigated} onChange={event => setMitigated(event.target.checked)} /> Apply mitigation
      </label>
    </div>
    <DependencyGraph selected={selected} trace={trace} />
    <fieldset style={{ minInlineSize: 0 }}>
      <legend>Request waterfall, 0–{scale} ms</legend>
      <label className="lab-control">
        <span>Inspect span</span>
        <select value={selected} onChange={event => setSelected(event.target.value)}>
          {trace.spans.map(span => <option key={span.key} value={span.key}>{span.label}</option>)}
        </select>
      </label>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {trace.spans.map(span => <li key={span.key} style={{ marginBlock: '0.55rem' }}>
          <div style={{ fontWeight: span.key === selected ? 'bold' : 'normal' }}>
            {span.label} · {span.start}–{span.start + span.duration} ms
          </div>
          <div aria-hidden="true" style={{ blockSize: 7, background: 'var(--plot)', position: 'relative' }}>
            <div style={{
              position: 'absolute', insetInlineStart: `${100 * span.start / scale}%`,
              inlineSize: `${100 * span.duration / scale}%`, blockSize: '100%',
              background: span.key === selected ? color.lime : color.teal,
            }} />
          </div>
        </li>)}
      </ul>
    </fieldset>
    <Metrics items={[
      ['Request elapsed', `${trace.elapsedMs} ms`], ['Response status', trace.status],
      ['Selected span', `${active.duration} ms`], ['Parent', parent?.label ?? 'Root span'],
      ['Critical branch', trace.criticalPath[1] === 'database' ? 'Readings DB' : 'Metadata'],
      ['Correlated event', correlated ? trace.event.eventName.replaceAll('_', ' ') : 'On another span'],
      ['Journey result', trace.degraded ? 'Reading with overlay unavailable' : trace.reading ? 'Reading returned' : 'Reading unavailable'],
    ]} />
    <p>Trace and log share trace ID <code style={{ overflowWrap: 'anywhere' }}>{trace.traceId}</code>. Event <code style={{ overflowWrap: 'anywhere' }}>{trace.event.eventName}</code> belongs to {trace.spans.find(span => span.spanId === trace.event.spanId).label}.</p>
    <p>The replay shows one affected request using a shared logical clock. It assumes both branches complete before the response. The metadata handler interval is nested within the client span and only the longer parallel branch sets the join time. The model omits clock skew, sampling and unrelated background work.</p>
  </>;
}
