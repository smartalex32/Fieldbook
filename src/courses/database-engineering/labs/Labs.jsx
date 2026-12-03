import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  coverageHistory, explainWork, indexWork, joinStations, landmarks, links, points, searchNeighbors,
} from './models.js';
import './labs.css';

function Select({ label, value, onChange, choices }) {
  return (
    <label className="db-lab-control">
      {label}
      <select value={value} onChange={event => onChange(event.target.value)}>
        {choices.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select>
    </label>
  );
}

export function JoinLab() {
  const [join, setJoin] = useState('inner');
  const [cutoff, setCutoff] = useState('120');
  const rows = joinStations(join, Number(cutoff));
  return (
    <div className="db-lab">
      <div className="db-lab-controls">
        <Select label="Join type" value={join} onChange={setJoin}
          choices={ [['inner', 'Inner'], ['left', 'Left']] } />
        <Select label="Earliest event time" value={cutoff} onChange={setCutoff}
          choices={ [['0', '0 s'], ['120', '120 s'], ['181', '181 s'], ['481', '481 s']] } />
      </div>
      <div className="db-lab-table">
        <table>
          <caption>Output grouped by station</caption>
          <thead><tr><th scope="col">Station</th><th scope="col">Matched times (s)</th><th scope="col">Joined rows</th><th scope="col">Temperatures</th><th scope="col">Mean (°C)</th></tr></thead>
          <tbody>{rows.map(row => (
            <tr key={row.station}>
              <th scope="row">{row.station}</th>
              <td>{row.times.join(', ') || 'None'}</td>
              <td>{row.rows}</td><td>{row.measurements}</td><td>{row.mean ?? 'NULL'}</td>
            </tr>
          ))}</tbody>
        </table>
        {rows.length === 0 && <p>No station matches this inner join.</p>}
      </div>
      <p>Fixed station and observation fixture. The cutoff is part of the join condition. A left join supplies a placeholder row where no observation matches.</p>
    </div>
  );
}

export function IndexLab({ initialQuery = 'equality' }) {
  const [rows, setRows] = useState('1000');
  const [query, setQuery] = useState(initialQuery);
  const model = indexWork(Number(rows), query);
  return (
    <div className="db-lab">
      <div className="db-lab-controls">
        <Select label="Indexed rows" value={rows} onChange={setRows}
          choices={[['1000', '1,000'], ['1000000', '1,000,000'], ['100000000', '100,000,000']]} />
        <Select label="Predicate" value={query} onChange={setQuery}
          choices={[['equality', 'One key'], ['range', 'Range of 400 keys']]} />
      </div>
      <div className="db-lab-path" aria-label="Tree levels from root to leaves">
        {model.levels.map((count, index) => (
          <div key={index}>
            <strong>{index === 0 ? 'Root' : index === model.levels.length - 1 ? 'Leaves' : 'Internal'}</strong>
            <span>{count.toLocaleString('en')} pages</span>
          </div>
        ))}
      </div>
      <Metrics items={[
        ['B+ tree visits', model.treeVisits],
        ['Sorted-run candidates', model.runCandidates],
        ['Hash index supports predicate', model.hashEligible ? 'Yes' : 'No'],
      ]} />
      <p>The tree holds 200 entries per leaf and at most 100 children per internal page. The range begins at a leaf boundary. All four hypothetical sorted runs have overlapping key spans. Candidate-run counts and tree page visits are different units of work. The model omits caching, splits, filters and compaction timing.</p>
    </div>
  );
}

export function PlanLab() {
  const [indexed, setIndexed] = useState(true);
  const [range, setRange] = useState(false);
  const [broad, setBroad] = useState(false);
  const [stale, setStale] = useState(false);
  const plan = explainWork({ indexed, range, broad, stale });
  const number = value => value.toLocaleString('en');
  return (
    <div className="db-lab">
      <div className="db-lab-controls">
        <Select label="Predicate shape" value={range ? 'range' : 'expression'}
          onChange={value => setRange(value === 'range')}
          choices={[['expression', 'Computed expression'], ['range', 'Direct range']]} />
        <label><input type="checkbox" checked={indexed} onChange={event => setIndexed(event.target.checked)} /> B-tree available</label>
        <label><input type="checkbox" checked={broad} onChange={event => setBroad(event.target.checked)} /> Broad match</label>
        <label><input type="checkbox" checked={stale} onChange={event => setStale(event.target.checked)} /> Use stale estimate</label>
      </div>
      <div className="db-lab-plan">
        <strong>Aggregate</strong>
        <div><strong>{plan.scan} on observation</strong>
          <p>{plan.condition} · {number(plan.estimatedRows)} estimated rows · {number(plan.actualRows)} actual rows in model</p>
        </div>
      </div>
      <Metrics items={[
        ['Chosen cost (model units)', number(plan.estimatedCost)],
        ['Estimated index cost', plan.indexCost === null ? 'Unavailable' : number(plan.indexCost)],
        ['Candidate rows inspected', number(plan.candidates)],
      ]} />
      <p>One million rows at 100 rows per page. Scan costs one unit per page. An eligible index costs three units plus four per estimated candidate page, capped at table size. Stale statistics assume 10,000 matches. No expression index, bitmap path, caching or hardware timings.</p>
    </div>
  );
}

export function IsolationLab({ initialMode = 'repeatable-read' }) {
  const [mode, setMode] = useState(initialMode);
  const [step, setStep] = useState(0);
  const history = coverageHistory(mode);
  const frame = history[step];
  return (
    <div className="db-lab">
      <Select label="Isolation" value={mode} onChange={value => { setMode(value); setStep(0); }}
        choices={[['repeatable-read', 'Repeatable Read'], ['serializable', 'Serializable']]} />
      <div className="db-lab-controls">
        <button type="button" className="button" disabled={step === 0}
          onClick={() => setStep(step - 1)}>Previous step</button>
        <button type="button" className="button" disabled={step === history.length - 1}
          onClick={() => setStep(step + 1)}>Next step</button>
      </div>
      <p role="status"><strong>Step {step + 1} of {history.length}.</strong> {frame.event}</p>
      <Metrics items={[
        ['Station A · T1', frame.a], ['Station B · T2', frame.b], ['Committed reporting count', frame.active],
      ]} />
      <p>Fixed schedule with both reads before either write. The rule requires at least one reporting station. The model shows committed state, pending status and one chosen abort victim. PostgreSQL decides the actual failure time and participant.</p>
    </div>
  );
}

const pointId = index => String.fromCharCode(65 + index);
const plotX = x => 26 + x * 36;
const plotY = y => 115 - y * 38;

export function VectorLab() {
  const [location, setLocation] = useState('east');
  const [budget, setBudget] = useState(2);
  const result = searchNeighbors(location, budget);
  const [qx, qy] = landmarks[location];
  return (
    <div className="db-lab">
      <Select label="Query landmark" value={location} onChange={setLocation}
        choices={[['west', 'West'], ['central', 'Central'], ['east', 'East']]} />
      <Slider name="Expansion budget (nodes)" value={budget} min={1} max={points.length} step={1}
        onChange={setBudget} />
      <svg className="db-lab-graph" viewBox="0 0 340 143" role="img"
        aria-label={`Neighbour graph with query near ${location}. Discovered points ${result.discovered.map(pointId).join(', ')}.`}>
        {links.map(([from, to]) => (
          <line key={`${from}-${to}`} x1={plotX(points[from][0])} y1={plotY(points[from][1])}
            x2={plotX(points[to][0])} y2={plotY(points[to][1])} stroke="var(--accent-border)" />
        ))}
        {points.map(([x, y], index) => (
          <g key={index} transform={`translate(${plotX(x)} ${plotY(y)})`}>
            <circle r={result.discovered.includes(index) ? 8 : 5}
              fill={result.discovered.includes(index) ? 'var(--accent)' : 'var(--plot)'} stroke="var(--accent)" />
            <text y="-13" textAnchor="middle" fill="var(--text)" fontSize="12">{pointId(index)}</text>
          </g>
        ))}
        <path d={`M${plotX(qx)-6} ${plotY(qy)-6}l12 12m0 -12l-12 12`} stroke="var(--text)" strokeWidth="2" />
      </svg>
      <Metrics items={[
        ['Exact top 3', result.exact.map(pointId).join(', ')],
        ['Returned IDs', result.found.map(pointId).join(', ')],
        ['Recall at 3', `${Math.round(result.recall * 100)}%`],
        ['Expanded nodes', result.expanded.map(pointId).join(', ')],
      ]} />
      <p>Fixed single-layer graph with nine synthetic points in unitless Euclidean space. Start at A and expand the closest discovered point. The × marks the query. A larger circle marks a discovered point. The model omits HNSW layers, index construction and timings.</p>
    </div>
  );
}
