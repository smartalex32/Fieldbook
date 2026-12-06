import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { sealStationMessage, stationAad } from './crypto-fixtures.js';
import './labs.css';

export default function MessageLab() {
  const [header, setHeader] = useState('matched');
  const [state, setState] = useState(null);
  const pending = state?.status === 'pending';
  const wrongAad = 'reading.v1|station=B|sequence=7';
  const receivedAad = header === 'matched' ? stationAad : wrongAad;
  const result = state?.results?.[header];

  async function run() {
    if (pending) return;

    setState({ status: 'pending' });
    try {
      const verify = await sealStationMessage();
      const [matched, mismatched] = await Promise.all([verify(stationAad), verify(wrongAad)]);
      setState({ status: 'complete', results: { matched, mismatched } });
    } catch {
      setState({ status: 'unavailable' });
    }
  }

  return <>
    <label className="lab-control crypto-lab-select">
      Receiver header
      <select value={header} disabled={pending} onChange={event => setHeader(event.target.value)}>
        <option value="matched">Matched station A</option>
        <option value="mismatched">Mismatched station B</option>
      </select>
    </label>
    <p>Sender bytes <code>{stationAad}</code></p>
    <p>Receiver bytes <code>{receivedAad}</code></p>
    <p>Both header checks use the same sealed record. Application identity and replay policy are separate checks.</p>
    <button type="button" className="button" onClick={run} aria-disabled={pending}>
      {pending ? 'Verifying…' : 'Seal and verify'}
    </button>
    <p role="status">{pending ? 'Generating key and checking the envelope.' :
      state?.status === 'unavailable' ? 'Could not complete the cryptographic operation. Use HTTPS or localhost, then retry.' :
      result ? (result.accepted ? 'Verified.' : 'Rejected. No plaintext released.') : ''}</p>
    {result && <Metrics items={[
      ['IV bytes', result.ivBytes],
      ['Sealed bytes including tag', result.sealedBytes],
      ['Released plaintext bytes', result.releasedBytes],
      ['Verified reading', result.reading ?? 'None'],
    ]} />}
  </>;
}
