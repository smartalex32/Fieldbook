import React from 'react';
import { Arrow, c, Device, Label, Ladder, ladderHeight, Wire } from '../../../components/lab/SystemFigure.jsx';
import {
  Cell, Eye, Head, Intruder, KeyShape, Lines, Note, Page, Padlock, Rule, Strip, tone, Verdict,
} from '../../../components/lab/SecurityFigure.jsx';

function CertChain() {
  const card = (y, title, subject, signer, colour) => <g>
    <Page x={96} y={y} w={208} h={56} tone={colour} title={title} lines={[subject]} /><KeyShape x={280} y={y + 34} s={0.7} hollow /><Note x={312} y={y + 22} anchor="start">{signer[0]}</Note><Note x={312} y={y + 38} anchor="start">{signer[1]}</Note>
  </g>;
  return <>
    <rect x="6" y="8" width="388" height="78" rx="8" fill={tone.good} fillOpacity=".08" stroke={tone.good} strokeDasharray="5 4" /><Lines x={14} y={36} anchor="start" lines={['already on', 'this device']} tone={tone.good} />
    {card(20, 'Trust anchor', 'Example Root', ['chosen in', 'advance'], tone.good)}
    <Arrow x1={200} y1={78} x2={200} y2={112} color={tone.key} /><Note x={210} y={102} anchor="start">signs</Note>
    {card(114, 'Issuing authority', 'Example Issuer 1', ['signed by', 'the root'], tone.sealed)}
    <Arrow x1={200} y1={172} x2={200} y2={206} color={tone.key} /><Note x={210} y={194} anchor="start">signs</Note>
    {card(208, 'Service certificate', 'collector.example.test', ['signed by', 'the issuer'], tone.sealed)}
    <Lines x={14} y={146} anchor="start" lines={['sent by', 'the service']} /><path d="M10 112V264" stroke={tone.sealed} strokeWidth="2" />
  </>;
}

function NameMatch() {
  const row = (y, name, ok) => <g>
    <Page x={8} y={y} w={176} h={50} tone={tone.open} title="Station expects" lines={['collector.example.test']} /><Page x={216} y={y} w={176} h={50} tone={tone.sealed} title="Certificate says" lines={[name]} />
    <Verdict x={200} y={y + 26} ok={ok} r={12} />
  </g>;
  return <>{row(12, 'collector.example.test', true)}{row(82, 'dashboard.example.test', false)}<Note x={200} y={156}>Both certificates may come from a trusted issuer.</Note></>;
}

function ValidityWindow() {
  const x = day => 20 + day * 5.4;
  return <>
    <Note x={20} y={18} anchor="start">Checked on 5 December, 12:00</Note>
    {[['Current', 0, 61, tone.good, true], ['Expired', 0, 30, tone.bad, false], ['Not started', 39, 61, tone.bad, false]].map(([name, from, to, colour, ok], index) => <g key={name}>
      <rect x={x(from)} y={36 + index * 38} width={x(to) - x(from)} height="24" rx="3" fill={colour} fillOpacity=".22" stroke={colour} strokeWidth="1.8" />
      <Label x={(index === 2 ? x(from) + 4 : x(from) + 8)} y={53 + index * 38} anchor="start" size={13} halo="none">{name}</Label><Verdict x={376} y={48 + index * 38} r={9} ok={ok} />
    </g>)}
    <path d={`M${x(34)} 28V148`} stroke={c.ink} strokeWidth="2.2" strokeDasharray="5 3" />
    <path d={`M20 152H${x(61)}`} stroke={c.axis} /><Note x={20} y={170} anchor="start">1 Nov</Note><Note x={x(30)} y={170}>1 Dec</Note><Note x={x(61)} y={170} anchor="end">1 Jan</Note>
    <Note x={200} y={194}>Withdrawal can end a certificate early, inside its dates.</Note>
  </>;
}

function ProvePossession() {
  return <>
    <Device kind="sensor" x={40} y={56} label="Station" size={13} /><Device kind="server" x={360} y={36} label="Collector" size={13} tone={tone.good} /><KeyShape x={322} y={30} s={0.8} />
    <Arrow x1={70} y1={40} x2={296} y2={30} color={tone.open} /><Note x={176} y={26}>fresh handshake bytes</Note>
    <Arrow x1={306} y1={56} x2={70} y2={64} color={tone.good} /><Note x={186} y={80} tone={tone.good}>signed with the private key</Note>
    <Rule y={104} />
    <Intruder x={352} y={136} label="has a copy" /><Page x={284} y={120} w={34} h={34} tone={tone.idle} /><Verdict x={186} y={136} ok={false} />
    <Lines x={8} y={132} anchor="start" lines={['A copy of the public', 'certificate cannot sign.']} />
  </>;
}

const handshake = [
  { from: 0, to: 1, label: 'ClientHello: offers, share', tone: tone.open },
  { from: 1, to: 0, label: 'ServerHello: choice, share', tone: tone.open },
  { from: 1, to: 0, label: 'certificate and its proof', tone: tone.sealed, dash: '6 3' },
  { from: 1, to: 0, label: 'Finished', tone: tone.good, dash: '6 3' },
  { from: 0, to: 1, label: 'Finished', tone: tone.good, dash: '6 3' },
  { from: 0, to: 1, label: 'reading 294 K', tone: tone.sealed, dash: '6 3' },
];
function Handshake() {
  return <>
    <Ladder actors={[{ x: 110, label: 'Station' }, { x: 330, label: 'Collector' }]} messages={handshake} step={40} slope={12} />
    <Padlock x={362} y={142} /><Wire d="M362 156V290" tone={tone.sealed} dash="3 4" /><Lines x={8} y={64} anchor="start" lines={['anyone can', 'read these']} tone={tone.open} />
    <Lines x={8} y={146} anchor="start" lines={['encrypted', 'from here']} tone={tone.sealed} /><Note x={8} y={204} anchor="start">check name</Note><Note x={8} y={220} anchor="start">and proof</Note>
  </>;
}

function KeySchedule() {
  const stage = (y, name, use, colour) => <g><Cell x={92} y={y} w={138} h={32} tone={tone.key} strong>{name}</Cell><Arrow x1={234} y1={y + 16} x2={258} y2={y + 16} color={colour} /><Lines x={264} y={y + 14} anchor="start" lines={use} /></g>;
  return <>
    <Cell x={92} y={10} w={138} h={28} tone={tone.open}>agreed secret</Cell>
    <Arrow x1={161} y1={40} x2={161} y2={56} color={tone.key} />{stage(58, 'handshake keys', ['hide the certificate,', 'make Finished'], tone.sealed)}
    <Arrow x1={161} y1={92} x2={161} y2={112} color={tone.key} />{stage(114, 'traffic keys', ['one for each', 'direction'], tone.sealed)}
    <Page x={2} y={58} w={78} h={88} tone={tone.limit} lines={['record', 'of the', 'messages', 'so far']} gap={16} /><Arrow x1={81} y1={74} x2={91} y2={74} color={tone.limit} /><Arrow x1={81} y1={130} x2={91} y2={130} color={tone.limit} />
    <Note x={200} y={174}>Change one handshake message and every later key differs.</Note>
  </>;
}

function RecordNonce() {
  const iv = ['5d', '31', '3e', 'b2', '67', '12', '76', 'ee', '13', '00', '0b', '30'];
  const seq = [...Array(11).fill('00'), '05'];
  const out = iv.map((value, index) => (Number.parseInt(value, 16) ^ Number.parseInt(seq[index], 16)).toString(16).padStart(2, '0'));
  return <>
    {[['fixed IV', iv, tone.key, 22], ['record 5', seq, tone.limit, 62], ['nonce', out, tone.good, 118]].map(([name, values, colour, y]) => <g key={name}><Note x={74} y={y + 18} anchor="end">{name}</Note><Strip x={82} y={y} w={310} values={values} tone={colour} mark={(_, index) => ({ strong: index === 11 })} /></g>)}
    <Rule y={102} x1={82} /><Label x={74} y={107} anchor="end" size={13}>XOR</Label><Note x={200} y={168}>Record 6 changes the last byte again, so no nonce repeats.</Note>
  </>;
}

function TwoChannels() {
  return <>
    <Device kind="sensor" x={34} y={70} label="Station" size={13} /><Device kind="gateway" x={200} y={70} label="Gateway" size={13} tone={tone.open} /><Device kind="server" x={366} y={70} label="Collector" size={13} />
    {[[60, 172], [228, 340]].map(([a, b], index) => <g key={a}><path d={`M${a} 60H${b}M${a} 80H${b}`} stroke={tone.sealed} strokeWidth="2.4" /><Arrow x1={a + 6} y1={70} x2={b - 4} y2={70} color={tone.sealed} width={1.6} /><Note x={(a + b) / 2} y={48} tone={tone.sealed}>connection {index + 1}</Note><Padlock x={(a + b) / 2} y={98} s={0.8} /></g>)}
    <Cell x={166} y={122} w={68} tone={tone.open} strong mono>294 K</Cell><Eye x={254} y={135} tone={tone.open} />
    <Note x={200} y={172}>Between the two locks, the gateway sees it.</Note>
  </>;
}

function ForwardSecrecy() {
  const row = (y, name, colour, text, ok) => <g><Head y={y}>{name}</Head><path d={`M14 ${y + 34}H386`} stroke={c.axis} strokeWidth="2" />
    <Cell x={36} y={y + 10} w={96} tone={tone.sealed} strong>November</Cell><Intruder x={262} y={y + 26} /><KeyShape x={296} y={y + 26} s={0.8} /><Note x={14} y={y + 60} anchor="start" tone={colour}>{text}</Note><Verdict x={152} y={y + 22} r={9} ok={ok} /></g>;
  return <>
    {row(18, 'Temporary shares, secrets erased', tone.good, 'December: the signing key leaks. November stays closed.', true)}
    <Rule y={94} />
    {row(114, 'A traffic key was kept in a log', tone.bad, 'December: the log leaks. November can be read.', false)}
  </>;
}

function EarlyData() {
  return <>
    <Device kind="sensor" x={36} y={44} label="Station" size={13} /><Device kind="server" x={364} y={62} label="Collector" size={13} />
    <Arrow x1={64} y1={44} x2={334} y2={44} color={tone.sealed} dashed="5 3" /><Note x={196} y={34} tone={tone.sealed}>early request: add reading no. 7</Note>
    <Intruder x={196} y={92} label="replays a copy" /><Arrow x1={218} y1={92} x2={334} y2={76} color={tone.bad} dashed="5 3" />
    <Page x={8} y={150} w={186} h={50} tone={tone.good} title="Reading a value early" lines={['twice does no harm']} /><Page x={206} y={150} w={186} h={50} tone={tone.bad} title="Adding a record early" lines={['may be added twice']} />
  </>;
}

export default {
  'certificate-validation': [274, CertChain],
  'name-match': [166, NameMatch],
  'validity-window': [204, ValidityWindow],
  'prove-possession': [178, ProvePossession],
  'tls-and-forward-secrecy': [ladderHeight(6, { step: 40 }), Handshake],
  'key-schedule': [184, KeySchedule],
  'record-nonce': [178, RecordNonce],
  'two-channels': [182, TwoChannels],
  'forward-secrecy': [184, ForwardSecrecy],
  'early-data': [208, EarlyData],
};
