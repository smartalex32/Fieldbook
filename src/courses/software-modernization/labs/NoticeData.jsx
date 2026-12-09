import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { compareNoticeData, initialNoticeData, stepNoticeData } from './notice-data.js';
import ScrollableTable from './ScrollableTable.jsx';
import '../modernization.css';

export default function NoticeData() {
  const [state, setState] = useState(initialNoticeData);
  const [writer, setWriter] = useState('earlier');
  const act = action => setState(current => stepNoticeData(current, action, writer));
  const expanded = state.phase !== 'Earlier reads';
  const promoted = state.phase === 'Candidate reads';
  const rows = compareNoticeData(state.rows);

  return <div className="modern-lab">
    <p>Harbour Workshop has three stored notice periods. Start with authoritative text, then follow one edit to loan R2.</p>
    <div className="modern-lab-controls">
      <label>
        Writer mode for the simulation
        <select value={writer} onChange={event => setWriter(event.target.value)} disabled={promoted}>
          <option value="earlier">Earlier writer (text only)</option>
          <option value="compatible">Compatible writer (both fields)</option>
        </select>
      </label>
      <div className="modern-lab-actions">
        <button className="button" type="button" onClick={() => act('expand')} disabled={expanded}>Expand fields</button>
        <button className="button" type="button" onClick={() => act('copy')} disabled={!expanded || promoted}>Copy from text</button>
        <button className="button" type="button" onClick={() => act('edit')} disabled={!expanded || promoted}>Apply late edit</button>
        <button className="button" type="button" onClick={() => act('compare')} disabled={!expanded || promoted}>Compare by key</button>
        <button className="button" type="button" onClick={() => act('promote')} disabled={!expanded || promoted}>Promote reads</button>
      </div>
    </div>
    <Metrics items={[
      ['Phase', state.phase],
      ['Text values', rows.length],
      ['Integer values', rows.filter(row => row.candidate !== null).length],
      ['Comparison', state.compared ? 'Current' : 'Pending'],
    ]} />
    <p className="modern-decision" role="status">{state.message}</p>
    <details>
      <summary>Stored values and comparison</summary>
      <ScrollableTable label="Notice comparison table">
        <table>
          <thead><tr><th scope="col">Loan</th><th scope="col">Text (days)</th><th scope="col">Integer (days)</th><th scope="col">Comparison</th></tr></thead>
          <tbody>{rows.map(row => <tr key={row.key}>
            <th scope="row">{row.key}</th>
            <td>{row.earlier}</td>
            <td>{row.candidate ?? (expanded ? 'Missing' : 'Pending expansion')}</td>
            <td>{state.compared ? row.status : 'Indeterminate'}</td>
          </tr>)}</tbody>
        </table>
      </ScrollableTable>
    </details>
    <p className="modern-limits">This ordered simulation has three valid text values, one edit to 9 days and two writer behaviours. Comparison normalises the text to a number. Real database migrations need concurrency, invalid-row handling and lock checks.</p>
  </div>;
}
