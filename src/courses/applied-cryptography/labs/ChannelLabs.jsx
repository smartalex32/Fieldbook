import React, { useState } from 'react';
import {
  Action, Actions, Arrow, Bench, c, Cell, ControlGroup, Drawing, Eye, Head, KeyShape, Label, Note, PlotStage, Result, Segmented, Select, tone, Verdict, Device,
} from '../../../components/lab/SecurityBench.jsx';
import { certificateCases, certificateTime, evaluateCertificate, expectedDnsName } from './models.js';

const day = 86_400_000;
const windowStart = Date.UTC(2026, 9, 25);
const windowEnd = Date.UTC(2027, 0, 8);
const reasons = {
  path: 'The issuer does not lead to an authority on this device’s list. The name, dates and status cannot make up for that.',
  name: 'The certificate is genuine, but it belongs to another service.',
  validity: 'The time of the check lies outside the dates on the certificate.',
  revoked: 'The certificate was withdrawn before its end date.',
  unknown: 'Nobody could say whether the certificate was withdrawn. This policy needs a clear “good”, so it stops.',
};

export function CertificateLab() {
  const [caseId, setCaseId] = useState('accepted');
  const certificate = certificateCases.find(item => item.id === caseId);
  const { gates, accepted } = evaluateCertificate(certificate, expectedDnsName, certificateTime);
  const failed = Object.keys(gates).find(id => !gates[id]);
  const colour = ok => (ok ? tone.good : tone.bad);
  return <Bench caption="All names, dates and states are invented. The check takes place on 5 December 2026 at 12:00 UTC.">
    <PlotStage formula="four separate checks" status={accepted ? 'Accepted' : 'Refused'} tone={accepted ? 'success' : 'danger'}>
      <Drawing height={352} maxWidth={560} label={`${certificate.label}. ${accepted ? 'All four checks pass.' : `The ${failed} check fails.`}`}>
        {width => {
          const right = width - 42;
          const x = time => 12 + (time - windowStart) / (windowEnd - windowStart) * (right - 24);
          const link = (right - 24 - 3 * 62) / 2;
          const row = (y, title, ok) => <g><Head x={12} y={y}>{title}</Head><Verdict x={width - 22} y={y + 24} ok={ok} r={13} /></g>;
          return <>
            {row(20, 'Issuer path', gates.path)}
            {['root', 'issuer', 'service'].map((name, index) => <Cell key={name} x={12 + index * (62 + link)} y={30} w={62} h={30} tone={index === 0 ? tone.good : gates.path ? tone.sealed : tone.bad}>{index === 0 || gates.path ? name : index === 1 ? 'unknown' : name}</Cell>)}
            {[0, 1].map(index => { const broken = index === 0 && !gates.path; return <path key={index} d={`M${12 + 62 + index * (62 + link) + 3} 45h${link - 6}`} stroke={broken ? tone.bad : tone.key} strokeWidth="2.6" strokeDasharray={broken ? '3 7' : undefined} />; })}
            <path d={`M8 78H${width - 8}M8 176H${width - 8}M8 274H${width - 8}`} stroke={c.line} />
            {row(98, 'Name', gates.name)}
            <Note x={12} y={122} anchor="start">expected</Note><Label x={84} y={122} anchor="start" size={13} mono>{expectedDnsName.replace('.example.test', '')}</Label>
            <Note x={12} y={144} anchor="start">on it</Note><Label x={84} y={144} anchor="start" size={13} mono tone={gates.name ? c.ink : tone.bad}>{certificate.dnsNames[0].replace('.example.test', '')}</Label>
            <Note x={12} y={164} anchor="start">both end in .example.test</Note>
            {row(196, 'Dates', gates.validity)}
            <rect x={x(certificate.validFrom)} y={210} width={x(certificate.validUntil) - x(certificate.validFrom)} height="20" rx="3" fill={colour(gates.validity)} fillOpacity=".25" stroke={colour(gates.validity)} strokeWidth="1.8" />
            <path d={`M12 238H${right - 12}`} stroke={c.axis} /><path d={`M${x(certificateTime)} 203V244`} stroke={c.ink} strokeWidth="2.4" />
            <Note x={x(certificateTime)} y={260}>5 Dec</Note><Note x={x(Date.UTC(2026, 10, 1))} y={260}>1 Nov</Note>
            {row(294, 'Withdrawn?', gates.status)}
            <Cell x={12} y={306} w={Math.min(210, right - 24)} h={32} tone={certificate.status === 'good' ? tone.good : tone.bad} dash={certificate.status === 'unknown' ? '5 4' : undefined}>{{ good: 'good', revoked: 'revoked', unknown: 'no answer' }[certificate.status]}</Cell>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Certificate"><Select name="Certificate fixture" value={caseId} onChange={setCaseId} options={certificateCases.map(({ id, label }) => [id, label])} /></ControlGroup>
    <Result items={[['Valid for', `${Math.round((certificate.validUntil - certificate.validFrom) / day)} days`], ['Decision', accepted ? 'Accept' : 'Reject']]}>
      {accepted ? 'All four answers are good, so the station may go on. It must still see proof that the service holds the private key.' : reasons[failed === 'status' ? certificate.status : failed]}
    </Result>
  </Bench>;
}

const messages = [
  { right: true, text: 'ClientHello', view: 'offers and a key share', open: true, keys: 'none', say: 'The station offers its settings and sends a temporary public share. No key exists yet.' },
  { right: false, text: 'ServerHello', view: 'choice and a key share', open: true, keys: 'handshake', say: 'The collector chooses and sends its own share. Both sides can now calculate the handshake keys.' },
  { right: false, text: 'Certificate', view: 'length and time only', keys: 'handshake', say: 'The certificate is already encrypted. The station checks the issuer, the name, the dates and the status.' },
  { right: false, text: 'CertificateVerify', view: 'length and time only', keys: 'handshake', say: 'The collector signs this handshake. That proves it holds the private key for the certificate.' },
  { right: false, text: 'Finished', view: 'length and time only', keys: 'handshake', say: 'A keyed check over all messages so far. The station now knows that both sides saw the same ones.' },
  { right: true, text: 'Finished', view: 'length and time only', keys: 'traffic', say: 'The station confirms as well. Both sides switch to traffic keys.' },
  { right: true, text: 'reading 294 K', view: 'length and time only', keys: 'traffic', say: 'The reading travels under a traffic key. An observer learns only that something was sent, and how long it is.' },
];

export function HandshakeLab() {
  const [step, setStep] = useState(1);
  const [identity, setIdentity] = useState('right');
  const wrong = identity === 'wrong';
  const total = wrong ? 3 : messages.length;
  const shown = messages.slice(0, step);
  const current = shown.at(-1);
  const stopped = wrong && step === 3;
  const choose = value => { setIdentity(value); if (value === 'wrong') setStep(Math.min(step, 3)); };
  return <Bench caption="One common TLS 1.3 handshake. Dashed arrows are encrypted.">
    <PlotStage formula={`message ${step} of ${messages.length}`} status={stopped ? 'The station stops' : step === messages.length ? 'Data flows' : 'In progress'} tone={stopped ? 'danger' : step === messages.length ? 'success' : 'primary'}>
      <Drawing height={396} maxWidth={560} label={`Message ${step}: ${current.text}. Keys held: ${current.keys}. On the network: ${current.view}.${stopped ? ' The name is wrong, so the station stops.' : ''}`}>
        {width => {
          const a = 34;
          const b = width - 34;
          return <>
            <Device kind="sensor" x={a} y={30} scale={0.85} /><Device kind="server" x={b} y={30} scale={0.85} tone={tone.good} />
            <Label x={a + 24} y={34} anchor="start" size={13}>Station</Label><Label x={b - 24} y={34} anchor="end" size={13}>Collector</Label>
            <path d={`M${a} 56V298M${b} 56V298`} stroke={c.axis} strokeWidth="1.6" />
            {messages.map((message, index) => {
              const y = 78 + index * 34;
              if (index >= step) return null;
              const now = index === step - 1;
              const colour = message.open ? tone.open : index === 6 ? tone.sealed : tone.good;
              return <g key={index}><Arrow x1={message.right ? a + 4 : b - 4} y1={y} x2={message.right ? b - 4 : a + 4} y2={y} color={stopped && now ? tone.bad : colour} width={now ? 3 : 1.8} dashed={message.open ? undefined : '6 4'} />
                <Label x={width / 2} y={y - 6} size={13} weight={now ? 700 : 550}>{message.text}</Label></g>;
            })}
            {stopped && <Verdict x={a} y={146} ok={false} r={13} />}
            {stopped && <Note x={width / 2} y={176} tone={tone.bad}>wrong name: dashboard</Note>}
            {[a, b].map((x, index) => <g key={x}><KeyShape x={index ? x - 4 : x + 4} y={316} tone={current.keys === 'none' ? tone.idle : tone.key} hollow={current.keys === 'none'} />
              <Note x={index ? x + 24 : x - 24} y={342} anchor={index ? 'end' : 'start'} tone={current.keys === 'none' ? c.muted : tone.key}>{current.keys === 'none' ? 'no shared key' : `${current.keys} keys`}</Note></g>)}
            <Eye x={width / 2 - 88} y={372} tone={current.open ? tone.open : tone.idle} shut={!current.open} /><Note x={width / 2 - 68} y={377} anchor="start" tone={c.ink}>{current.view}</Note>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <ControlGroup title="Certificate from the collector"><Segmented label="Name on the certificate" value={identity} onChange={choose} options={[['right', 'collector'], ['wrong', 'dashboard']]} /></ControlGroup>
    <Actions>
      <Action primary disabled={step >= total} onClick={() => setStep(step + 1)}>Next message</Action>
      <Action disabled={step === 1} onClick={() => setStep(1)}>Start again</Action>
    </Actions>
    <Result items={[['Keys on both sides', current.keys === 'none' ? 'None' : current.keys === 'traffic' ? 'Traffic keys' : 'Handshake keys'], ['The network can read', current.view]]}>
      {stopped ? 'The certificate is for dashboard.example.test. The station wanted collector.example.test, so it ends the connection and sends no reading.' : current.say}
    </Result>
  </Bench>;
}
