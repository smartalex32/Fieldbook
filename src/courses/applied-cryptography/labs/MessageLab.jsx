import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { authenticateMessage, stationAad } from './crypto-fixtures.js';
import './labs.css';

export default function MessageLab() {
  const [header, setHeader] = useState('matched');
  const [state, setState] = useState(null);
  const pending = state?.status === 'pending';
  const receivedAad = header === 'matched' ? stationAad : 'reading.v1|station=B|sequence=7';

  async function run() {
    if (pending) return;

    setState({ status: 'pending' });
    try {
      const result = await authenticateMessage(receivedAad);
      setState({ status: 'complete', result });
    } catch {
      setState({ status: 'unavailable' });
    }
  }

  return <>
    <label className="lab-control crypto-lab-select">
      Receiver header
      <select value={header} disabled={pending} onChange={event => {
        setHeader(event.target.value);
        setState(null);
      }}>
        <option value="matched">Matched station A</option>
        <option value="mismatched">Mismatched station B</option>
      </select>
    </label>
    <p>The sender authenticates station A and sequence 7.</p>
    <button type="button" className="button" onClick={run} aria-disabled={pending}>
      {pending ? 'Verifying…' : 'Seal and verify'}
    </button>
    <p role="status">{pending ? 'Generating key and checking the envelope.' :
      state?.status === 'unavailable' ? 'Could not complete the cryptographic operation. Use HTTPS or localhost, then retry.' :
      state?.result ? (state.result.accepted ? 'Verified.' : 'Rejected. No plaintext released.') : ''}</p>
    {state?.result && <Metrics items={[
      ['IV bytes', state.result.ivBytes],
      ['Sealed bytes including tag', state.result.sealedBytes],
      ['Released plaintext bytes', state.result.releasedBytes],
      ['Verified reading', state.result.reading ?? 'None'],
    ]} />}
  </>;
}
