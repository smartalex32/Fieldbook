import React, { useEffect, useId, useRef, useState } from 'react';
import { Choice, Range } from './Controls.jsx';
import { freshness, handoffErrors, navTrees, stationRows } from './models.js';

const pair = [['plain', 'Equal weight'], ['structured', 'Task-first hierarchy']];

export function HierarchyLab() {
  const [variant, setVariant] = useState('plain');
  return <div className="ux-lab">
    <Choice label="Card hierarchy" value={variant} onChange={setVariant} options={pair} />
    <div className={'ux-panel ux-card-' + variant}>
      <h3>North 07</h3>
      <p className="ux-card-status">▲ Stale · 180 s old</p>
      <p className="ux-card-age">Last observation 09:01 UTC</p>
      <p className="ux-card-meta">Channel N7-A · sensor group North</p>
    </div>
  </div>;
}

export function NavigationLab() {
  const location = useRef(null);
  const [variant, setVariant] = useState('system');
  const [path, setPath] = useState([]);
  const [selections, setSelections] = useState([]);
  const current = path.at(-1) ?? navTrees[variant];
  function chooseTree(value) {
    setVariant(value);
    setPath([]);
    setSelections([]);
  }
  return <div className="ux-lab">
    <Choice label="Menu tree" value={variant} onChange={chooseTree}
      options={Object.entries(navTrees).map(([key, value]) => [key, value.label])} />
    <div className="ux-panel">
      <p ref={location} tabIndex={-1}>Location · {path.length ? path.map(node => node.label).join(' / ') : 'Root'}</p>
      <div className="ux-inline">
        {(current.children ?? []).map(node => <button type="button" className="button" key={node.label}
          onClick={() => {
            setPath([...path, node]);
            setSelections([...selections, node.label]);
            location.current.focus();
          }}>{node.label}</button>)}
        {path.length > 0 && <button type="button" className="button"
          onClick={() => {
            setPath(path.slice(0, -1));
            location.current.focus();
          }}>One level up</button>}
        <button type="button" className="button" onClick={() => chooseTree(variant)}>Restart path</button>
      </div>
      {current.destination === 'report' && <p>North 07 last reported at 09:01 UTC.</p>}
      {current.destination === 'handoff' && <p>Previous shift reported intermittent feeds.</p>}
      {current.destination === 'trend' && <p>Wind trend for the past hour.</p>}
      <p>First choice · {selections[0] ?? 'None'} · {selections.length} forward selections</p>
    </div>
  </div>;
}

export function FormLab() {
  const prefix = useId();
  const stationField = useRef(null);
  const noteField = useRef(null);
  const [variant, setVariant] = useState('generic');
  const [station, setStation] = useState('North 07');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const specific = variant === 'specific';
  useEffect(() => {
    if (specific && (errors.station || errors.note)) {
      (errors.station ? stationField : noteField).current.focus();
    }
  }, [specific, errors]);
  function reset(value) {
    setVariant(value);
    setStation('North 07');
    setNote('');
    setErrors({});
    setStatus('');
  }
  function submit(event) {
    event.preventDefault();
    const next = handoffErrors(station, note);
    setErrors(next);
    if (next.station || next.note) {
      setStatus(specific ? 'Correct the marked field.' : 'Submission failed. Try again.');
      if (!specific) {
        setStation('');
        setNote('');
      }
    } else {
      const name = station.trim();
      setStatus('Handoff saved for ' + name + ' in this example.'
        + (name === 'North 07' ? '' : ' The exercise asks for North 07.'));
    }
  }
  return <div className="ux-lab">
    <Choice label="Error treatment" value={variant} onChange={reset}
      options={ [['generic', 'Generic error'], ['specific', 'Preserved input and field errors']] } />
    <form className="ux-panel ux-fields" onSubmit={submit} noValidate>
      <label htmlFor={prefix + '-station'}>Station identifier (required)</label>
      <input id={prefix + '-station'} ref={stationField} value={station} required
        aria-invalid={specific && !!errors.station}
        aria-describedby={specific && errors.station ? prefix + '-station-error' : undefined}
        onChange={event => setStation(event.target.value)} />
      {specific && errors.station && <p id={prefix + '-station-error'}>{errors.station}</p>}
      <label htmlFor={prefix + '-note'}>Handoff note (required)</label>
      <textarea id={prefix + '-note'} ref={noteField} value={note} required
        aria-invalid={specific && !!errors.note}
        aria-describedby={specific && errors.note ? prefix + '-note-error' : undefined}
        onChange={event => setNote(event.target.value)} />
      {specific && errors.note && <p id={prefix + '-note-error'}>{errors.note}</p>}
      <button type="submit" className="button">Submit handoff</button>
      <p role="status">{status}</p>
    </form>
  </div>;
}

export function ResponsiveLab() {
  const [width, setWidth] = useState(280);
  const [variant, setVariant] = useState('fixed');
  return <div className="ux-lab">
    <div className="ux-inline">
      <Choice label="Layout" value={variant} onChange={setVariant}
        options={ [['fixed', 'Fixed two columns'], ['reflow', 'Reflowing columns']] } />
      <Range label="Requested preview width" unit="CSS px" value={width} onChange={setWidth} min={240} max={560} step={20} />
    </div>
    <p>The preview uses the requested width up to the space available.</p>
    <div className="ux-preview" style={{ width }}>
      <div className={'ux-preview-content ux-preview-' + variant}>
        <section className="ux-panel"><h3>North 07</h3><p>Stale · last observation 09:01 UTC</p></section>
        <details className="ux-panel"><summary>Station details</summary><p>Wind 12 m/s · Channel N7-A</p></details>
      </div>
    </div>
    <p>In the fixed version the example exceeds its preview at narrow widths. The scroll region contains the overflow.</p>
  </div>;
}

export function DensityLab() {
  const [variant, setVariant] = useState('all');
  const [stale, setStale] = useState(false);
  const rows = stale ? stationRows.filter(row => freshness(row.age) === 'Stale') : stationRows;
  return <div className="ux-lab">
    <div className="ux-inline">
      <Choice label="Table density" value={variant} onChange={setVariant}
        options={ [['all', 'All columns'], ['triage', 'Triage columns']] } />
      <label><input type="checkbox" checked={stale} onChange={event => setStale(event.target.checked)} /> Stale only</label>
    </div>
    <p role="status">{rows.length} of {stationRows.length} stations</p>
    <div className="ux-scroll" tabIndex={0} role="region" aria-label="Station table">
      <table>
        <caption>OpenSky stations at 09:04 UTC</caption>
        <thead><tr><th scope="col">Station</th><th scope="col">Age (s)</th><th scope="col">Freshness</th>
          {variant === 'all' && <><th scope="col">Wind (m/s)</th><th scope="col">Temperature (°C)</th><th scope="col">Channel</th></>}
          {variant === 'triage' && <th scope="col">Details</th>}
        </tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}>
          <th scope="row">{row.id}</th><td>{row.age ?? 'Unknown'}</td><td>{freshness(row.age)}</td>
          {variant === 'all' && <><td>{row.wind ?? 'Unavailable'}</td><td>{row.temp?.toFixed(1) ?? 'Unavailable'}</td><td>{row.channel}</td></>}
          {variant === 'triage' && <td><details><summary>Details for {row.id}</summary>
            <p>Channel {row.channel} · wind {row.wind === null ? 'unavailable' : row.wind + ' m/s'}</p>
            <p>{row.time ? 'Observed at ' + row.time + ' UTC' : 'Observation time unknown'}</p>
          </details></td>}
        </tr>)}</tbody>
      </table>
    </div>
  </div>;
}
