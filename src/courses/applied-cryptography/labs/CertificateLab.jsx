import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { certificateCases, certificateTime, evaluateCertificate, expectedDnsName } from './models.js';

import './labs.css';

const outcome = passed => passed ? 'Pass' : 'Fail';

export default function CertificateLab() {
  const [caseId, setCaseId] = useState('accepted');
  const certificate = certificateCases.find(item => item.id === caseId);
  const { gates, accepted } = evaluateCertificate(certificate, expectedDnsName, certificateTime);

  return <>
    <label className="lab-control crypto-lab-select">
      Certificate fixture
      <select value={caseId} onChange={event => setCaseId(event.target.value)}>
        {certificateCases.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
      </select>
    </label>
    <p>Expected name <strong>{expectedDnsName}</strong>. Presented DNS SAN <strong>{certificate.dnsNames[0]}</strong>.</p>
    <p>Verification time <time dateTime={new Date(certificateTime).toISOString()}>5 Dec 2026, 12:00 UTC</time>.</p>
    <p>Leaf validity runs from {new Date(certificate.validFrom).toISOString()} through {new Date(certificate.validUntil).toISOString()}.</p>
    <Metrics items={[
      ['Trusted path', outcome(gates.path)],
      ['Service name', outcome(gates.name)],
      ['Validity interval', outcome(gates.validity)],
      ['Status gate', outcome(gates.status) + ' · ' + certificate.status],
      ['Policy decision', accepted ? 'Accept' : 'Reject'],
    ]} />
  </>;
}
