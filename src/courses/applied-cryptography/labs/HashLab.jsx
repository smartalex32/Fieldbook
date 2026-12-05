import React, { useEffect, useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { compareDigest, hashCases } from './crypto-fixtures.js';
import './labs.css';

export default function HashLab() {
  const [caseId, setCaseId] = useState('abc');
  const [state, setState] = useState(null);
  const fixture = hashCases.find(item => item.id === caseId);

  useEffect(() => {
    let current = true;
    compareDigest(fixture.input).then(
      result => { if (current) setState({ fixture, result }); },
      () => { if (current) setState({ fixture, error: true }); },
    );
    return () => { current = false; };
  }, [fixture]);

  const active = state?.fixture === fixture ? state : null;

  return <>
    <label className="lab-control crypto-lab-select">
      Input fixture
      <select value={caseId} onChange={event => {
        setState(null);
        setCaseId(event.target.value);
      }}>
        {hashCases.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
      </select>
    </label>
    <p role="status">{active?.error ? 'SHA-256 unavailable. Use Fieldbook on HTTPS or localhost.' :
      active ? 'Digest calculated.' : 'Calculating SHA-256…'}</p>
    {active?.result && <>
      <Metrics items={[
        ['UTF-8 input bytes', active.result.inputBytes],
        ['Digest bits', active.result.digestBits],
        ['Bits differing from abc', active.result.difference],
      ]} />
      <p>Encoded input <code className="crypto-lab-bytes">{active.result.inputHex || '(empty)'}</code></p>
      <p>SHA-256 digest <code className="crypto-lab-bytes">{active.result.digestHex}</code></p>
    </>}
  </>;
}
