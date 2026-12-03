import React, { useState } from 'react';
import { analyzeTrace, traceNodes } from './models.js';
import './requirements-labs.css';

function PathList({ path, direction }) {
  if (!path.length) return <p>No reachable records.</p>;

  return <ul>{path.map(({ id, via, kind }) => (
    <li key={id}><strong>{id}</strong> · {traceNodes[id].title} ({direction === 'upstream' ? id : via} {kind} {direction === 'upstream' ? via : id})</li>
  ))}</ul>;
}

export default function TraceLab({ initialNode = 'SYS-01' }) {
  const [selected, setSelected] = useState(initialNode);
  const [sourceLinked, setSourceLinked] = useState(true);
  const [checkLinked, setCheckLinked] = useState(true);
  const { edges, upstream, downstream, orphans, missingChecks } = analyzeTrace(selected, { sourceLinked, checkLinked });

  return (
    <div className="requirements-lab">
      <label className="field">
        Record to trace
        <select value={selected} onChange={event => setSelected(event.target.value)}>
          {Object.entries(traceNodes).map(([id, { kind }]) => <option key={id} value={id}>{id} · {kind}</option>)}
        </select>
      </label>
      <p>{traceNodes[selected].title}</p>
      <label className="link-control">
        <input type="checkbox" checked={sourceLinked} onChange={event => setSourceLinked(event.target.checked)} />
        Keep operator need linked to SYS-01
      </label>
      <label className="link-control">
        <input type="checkbox" checked={checkLinked} onChange={event => setCheckLinked(event.target.checked)} />
        Keep T-01 linked to SW-01
      </label>
      <div aria-live="polite">
        <p><strong>Requirements without approved rationale</strong> · {orphans.join(', ') || 'None'}</p>
        <p><strong>Requirements without a planned check</strong> · {missingChecks.join(', ') || 'None'}</p>
      </div>
      <section>
        <h4>Upstream of {selected}</h4>
        <PathList path={upstream} direction="upstream" />
      </section>
      <section>
        <h4>Downstream of {selected}</h4>
        <PathList path={downstream} direction="downstream" />
      </section>
      <details>
        <summary>Inspect all current links</summary>
        <ul>{edges.map(({ from, to, kind }) => <li key={from + '/' + to}>{from} {kind} {to}</li>)}</ul>
      </details>
      <p className="lab-caption">Each list shows the first path found to a record. The graph checks local links, without versions or verdicts. Review other dependencies and the intended-use task when a change could affect them.</p>
    </div>
  );
}
