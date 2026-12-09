import React, { useLayoutEffect, useRef, useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { compareNoticeData, initialNoticeData, stepNoticeData } from './notice-data.js';
import ScrollableTable from './ScrollableTable.jsx';
import '../modernization.css';

export default function NoticeData() {
  const [state, setState] = useState(initialNoticeData);
  const copyButton = useRef(null);
  const decision = useRef(null);
  const act = (action, writer) => setState(current => stepNoticeData(current, action, writer));
  const expanded = state.phase !== 'Earlier reads';
  const promoted = state.phase === 'Candidate reads';
  const rows = compareNoticeData(state.rows);

  useLayoutEffect(() => {
    if (promoted) decision.current.focus();
    else if (expanded) copyButton.current.focus();
  }, [expanded, promoted]);

  return <div className="modern-lab">
    <p>Harbour Workshop has three stored notice periods. Start with authoritative text, then follow one edit to loan R2.</p>
    <div className="modern-lab-controls">
      <label>
        Assumed active writer
        <select value={state.writer} onChange={event => act('select-writer', event.target.value)} disabled={promoted}>
          <option value="earlier">Earlier writer (text only)</option>
          <option value="compatible">Compatible writer (both fields)</option>
        </select>
      </label>
      <div className="modern-lab-actions">
        <button className="button" type="button" onClick={() => act('expand')} disabled={expanded}>Expand fields</button>
        <button ref={copyButton} className="button" type="button" onClick={() => act('copy')} disabled={!expanded || promoted}>Copy from text</button>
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
      ['Compatible writer witness', state.writerWitness ?? 'Awaiting an edit'],
    ]} />
    <p className="modern-decision" ref={decision} tabIndex={-1} role="status">{state.message}</p>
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
    <p className="modern-limits">The selector supplies the assumption about which writer owns updates. The edit demonstrates how that writer changes R2 in this ordered simulation. Comparison normalises valid text to a number. Real migrations need evidence about all writers, concurrent transactions, invalid rows and locks.</p>
  </div>;
}
