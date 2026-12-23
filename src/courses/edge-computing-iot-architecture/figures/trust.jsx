import React from 'react';
import { Arrow, c, Cross, Device, exchangeTone, Fields, Label, Ladder, ladderHeight, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Bar, Note, tone } from './parts.jsx';

const Key = ({ x, y, color = c.ink }) => <g fill="none" stroke={color} strokeWidth="2.4"><circle cx={x - 8} cy={y} r="6" /><path d={`M${x - 2} ${y}H${x + 14}v6M${x + 8} ${y}v5`} /></g>;

/** Certificate as a small document with a seal. */
function Certificate({ x, y, w = 128, h = 62, lines, sealed = tone.decision }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} stroke={c.ink} strokeWidth="1.8" />
    {lines.map((line, index) => <Note key={line} x={x + 8} y={y + 19 + index * 17} anchor="start" weight={index ? 500 : 700} halo="none">{line}</Note>)}
    <circle cx={x + w} cy={y + h - 8} r="10" fill={c.plot} stroke={sealed} strokeWidth="2.2" /><circle cx={x + w} cy={y + h - 8} r="5" fill={sealed} />
  </g>;
}

function SharedKey() {
  const panel = (left, title, keys, cut, note, color) => <g>
    <Label x={left + 90} y={20}>{title}</Label>
    {['N07', 'Spare'].map((name, index) => <g key={name}><Device kind="sensor" x={left + 46 + index * 90} y={62} tone={cut[index] ? tone.idle : tone.observation} label={name} size={13} /><Key x={left + 42 + index * 90} y={118} color={keys[index]} />{cut[index] && <Cross x={left + 44 + index * 90} y={118} size={13} />}</g>)}
    <Note x={left + 90} y={154} tone={color}>{note}</Note>
  </g>;
  return <>
    {panel(10, 'One shared key', [c.ink, c.ink], [true, true], 'both lose access', tone.fault)}<path d="M200 10V160" stroke={c.line} />
    {panel(210, 'A key for each', [c.ink, tone.compute], [false, true], 'only the spare is out', tone.decision)}
    <Note x={200} y={180} tone={c.muted}>The operator blocks the key of the lost spare.</Note>
  </>;
}

function TwoGates() {
  const lane = (y, name, stop, note, color) => <g>
    <Note x={8} y={y - 9} anchor="start">{name}</Note><path d={`M8 ${y}H${stop}`} stroke={color} strokeWidth="3" />
    {stop < 330 ? <Cross x={stop + 6} y={y} /> : <Arrow x1={stop - 14} y1={y} x2={stop} y2={y} color={color} width={3} />}
    <Note x={392} y={y + 5} anchor="end" tone={color}>{note}</Note>
  </g>;
  return <>
    {[[172, 'Who are you?', 'authentication'], [282, 'May you do this?', 'authorisation']].map(([x, question, word]) => <g key={word}><Note x={x} y={18}>{question}</Note><rect x={x - 5} y="28" width="10" height="126" rx="3" fill={c.ink} fillOpacity=".75" /><Note x={x} y={174} weight={500} tone={c.muted}>{word}</Note></g>)}
    {lane(62, 'G3, cluster 3', 340, 'stored', tone.decision)}{lane(102, 'G3, cluster 4', 260, 'refused', tone.fault)}{lane(142, 'unknown device', 150, 'refused', tone.fault)}
  </>;
}

function CertificateParts() {
  return <>
    <Note x={74} y={18}>In the device</Note><Device kind="gateway" x={74} y={56} tone={tone.compute} label="G3" size={13} /><Key x={72} y={116} /><Note x={74} y={142}>private key</Note><Note x={74} y={159} weight={500} tone={c.muted}>never leaves</Note>
    <Note x={216} y={18}>Shown to everyone</Note><Certificate x={148} y={34} w={136} h={72} lines={['name: G3', 'public key of G3', 'signed by: Basin']} /><Note x={216} y={136}>certificate</Note>
    <Arrow x1={300} y1={98} x2={330} y2={98} color={tone.decision} /><Note x={360} y={18}>Receiver</Note><circle cx="350" cy="98" r="14" fill={c.plot} stroke={tone.decision} strokeWidth="2.4" /><circle cx="350" cy="98" r="7" fill={tone.decision} /><Tick x={378} y={98} /><Note x={354} y={136}>trust anchor</Note><Note x={354} y={153} weight={500} tone={c.muted}>from Basin</Note>
    <Note x={200} y={186}>The receiver knows the signer, so it believes the name.</Note>
  </>;
}

function TwoCertificates() {
  return <>
    <Label x={96} y={20}>From the factory</Label><Device kind="gateway" x={96} y={58} tone={tone.compute} />
    <Certificate x={28} y={92} lines={['serial 4711', 'signed: maker']} h={46} sealed={tone.idle} /><Note x={96} y={160}>IDevID</Note><Note x={96} y={177} weight={500} tone={c.muted}>stays for life</Note>
    <Arrow x1={176} y1={58} x2={224} y2={58} color={c.ink} width={2.6} /><Note x={200} y={44}>enrol</Note>
    <Label x={300} y={20}>In the basin</Label><Device kind="gateway" x={300} y={58} tone={tone.compute} />
    <Certificate x={232} y={92} lines={['G3, cluster 3', 'signed: Basin']} h={46} /><Note x={300} y={160}>LDevID</Note><Note x={300} y={177} weight={500} tone={c.muted}>the owner can replace it</Note>
  </>;
}

const proof = { step: 40, bottomPad: 6 };
const proofHeight = ladderHeight(3, proof);
function ProveKey() {
  return <>
    <Ladder {...proof} actors={[{ x: 90, label: 'G3' }, { x: 310, label: 'Regional centre' }]} messages={[
      { from: 0, to: 1, label: 'certificate: “I am G3”', tone: exchangeTone.request },
      { from: 1, to: 0, label: 'a new random number', tone: exchangeTone.reply },
      { from: 0, to: 1, label: 'the number, signed', tone: exchangeTone.request },
    ]} />
    <Key x={64} y={150} /><Tick x={332} y={146} size={8} />
    <path d={`M8 ${proofHeight + 6}H392`} stroke={c.line} />
    <Note x={14} y={proofHeight + 30} anchor="start">Someone who copied the certificate</Note><Arrow x1={14} y1={proofHeight + 50} x2={230} y2={proofHeight + 50} color={tone.fault} dashed="5 4" /><Cross x={244} y={proofHeight + 50} /><Note x={262} y={proofHeight + 55} anchor="start" tone={tone.fault}>cannot sign it</Note>
  </>;
}

function AttestationRoles() {
  const role = (x, kind, name, word) => <g><Device kind={kind} x={x} y={58} tone={tone.compute} label={name} size={13} /><Note x={x} y={20} weight={700}>{word}</Note></g>;
  return <>
    {role(48, 'gateway', 'G3', 'Attester')}{role(200, 'server', 'Checker', 'Verifier')}{role(346, 'cloud', 'Update service', 'Relying Party')}
    <Arrow x1={76} y1={58} x2={172} y2={58} color={exchangeTone.request} width={2.4} /><Note x={124} y={48}>Evidence</Note><Arrow x1={228} y1={58} x2={318} y2={58} color={exchangeTone.reply} width={2.4} /><Note x={272} y={48}>Result</Note>
    <Bar x={8} y={112} w={90} h={30} color={tone.idle} label="runs 7f3a" /><Bar x={136} y={112} w={128} h={30} color={tone.idle} label="approved: 7f3a" /><Bar x={300} y={112} w={92} h={30} color={tone.decision} strong label="let it join" />
    <Note x={117} y={133}>=</Note><Arrow x1={268} y1={127} x2={296} y2={127} color={tone.decision} /><Note x={200} y={168}>7f3a stands for the measured software of the gateway.</Note>
  </>;
}

function VoucherParts() {
  const y = [70, 104, 138];
  return <>
    <Label x={98} y={20}>Voucher</Label><rect x="14" y="32" width="168" height="132" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="2" />
    <Note x={24} y={52} anchor="start" weight={500} tone={c.muted}>for one device only</Note>{['device: 4711', 'trust: Basin', 'signed by: maker'].map((line, index) => <Label key={line} x={24} y={y[index] + 10} anchor="start" halo="none">{line}</Label>)}
    <Label x={312} y={20}>New gateway</Label>
    <Bar x={238} y={60} w={148} h={28} color={tone.idle} label="my number: 4711" /><Bar x={238} y={94} w={148} h={28} color={tone.decision} strong label="so I trust Basin" /><Bar x={238} y={128} w={148} h={28} color={tone.idle} label="I know my maker" />
    {[74, 142].map(at => <g key={at}><path d={`M186 ${at}H234`} stroke={tone.decision} strokeWidth="2" /><circle cx="210" cy={at} r="10" fill={c.plot} /><Tick x={210} y={at} /></g>)}
    <Arrow x1={186} y1={108} x2={234} y2={108} color={tone.decision} width={2.4} />
  </>;
}

const joining = { step: 42, bottomPad: 10 };
function JoinLadder() {
  return <Ladder {...joining} actors={[{ x: 62, label: 'New gateway' }, { x: 214, label: 'Registrar' }, { x: 350, label: 'Maker' }]} messages={[
    { from: 0, to: 1, label: 'factory identity', tone: exchangeTone.request, side: 'is it ours?', sideAnchor: 'end' },
    { from: 1, to: 2, label: 'voucher, please', tone: exchangeTone.request },
    { from: 2, to: 1, label: 'signed voucher', tone: exchangeTone.reply },
    { from: 1, to: 0, label: 'voucher', tone: exchangeTone.reply },
    { from: 0, to: 1, label: 'voucher is good: join', tone: exchangeTone.request },
    { from: 1, to: 0, label: 'certificate for G3', tone: exchangeTone.reply },
  ]} />;
}

function OwnershipTransfer() {
  const stage = (x, name, badge, color, notes) => <g>
    <Label x={x} y={20}>{name}</Label><Device kind="gateway" x={x} y={60} tone={color} />
    <Bar x={x - 50} y={90} w={100} h={28} color={badge ? color : tone.idle} strong={Boolean(badge)} dash={badge ? undefined : '4 3'} label={badge ?? 'no credential'} />
    {notes.map((note, index) => <Note key={note} x={x} y={138 + index * 17} weight={500}>{note}</Note>)}
  </g>;
  return <>
    {stage(66, 'Old owner', 'key for A', tone.compute, ['permission', 'keys, stored data'])}{stage(200, 'Cleared', null, tone.idle, ['permission removed', 'keys, data wiped'])}{stage(334, 'New owner', 'key for B', tone.decision, ['enrolled again', 'new permission'])}
    <Arrow x1={96} y1={60} x2={168} y2={60} color={c.ink} /><Arrow x1={232} y1={60} x2={304} y2={60} color={c.ink} />
    <Note x={200} y={184} tone={c.muted}>The inventory records every step.</Note>
  </>;
}

function PackageDigest() {
  const row = (y, name, changed, digest) => <g>
    <Note x={8} y={y} anchor="start">{name}</Note><Fields x={14} y={y + 8} w={168} h={30} items={Array.from({ length: 8 }, (_, index) => ({ size: 1, tone: changed && index === 5 ? tone.fault : tone.compute, strong: changed && index === 5 }))} />
    <Arrow x1={188} y1={y + 23} x2={214} y2={y + 23} color={c.ink} /><Bar x={218} y={y + 8} w={62} h={30} color={changed ? tone.fault : tone.decision} label={digest} />
    <Note x={296} y={y + 28}>{changed ? '≠' : '='}</Note><Bar x={312} y={y + 8} w={62} h={30} color={tone.idle} label="9c41" />
    {changed ? <Cross x={386} y={y + 23} size={5} /> : <Tick x={386} y={y + 23} size={6} />}
  </g>;
  return <>
    <Note x={249} y={16}>digest</Note><Note x={343} y={16}>manifest</Note>{row(38, 'The image as released', false, '9c41')}{row(106, 'One byte is different', true, '02e7')}
    <Note x={200} y={172} tone={c.muted}>The manifest itself is signed, so nobody can change it.</Note>
  </>;
}

function VersionFloor() {
  const versions = ['2.2', '2.3', '2.4', '2.5'];
  const x = index => 60 + index * 92;
  return <>
    <rect x={x(1) - 34} y="34" width={x(3) - x(1) + 72} height="60" rx="5" fill={tone.decision} fillOpacity=".12" /><Note x={x(2)} y={26} tone={tone.decision}>may start</Note><Note x={x(0) - 6} y={26} tone={tone.fault}>refused</Note>
    <path d={`M${x(1) - 34} 30V124`} stroke={tone.wait} strokeWidth="3" /><Note x={x(1) - 40} y={120} anchor="end" tone={tone.wait}>security floor</Note>
    {versions.map((version, index) => <g key={version}><Bar x={x(index) - 26} y={48} w={52} h={32} color={index ? tone.compute : tone.fault} strong={index > 1} dash={index ? undefined : '5 3'} label={version} /></g>)}
    <Cross x={x(0) + 40} y={64} />
    <Note x={x(2)} y={112}>in slot A,</Note><Note x={x(2)} y={129} weight={500}>the way back</Note><Note x={x(3)} y={112}>in slot B,</Note><Note x={x(3)} y={129} weight={500}>on trial</Note>
    <Note x={200} y={156} tone={c.muted}>Version 2.2 is signed too, but it has a known hole.</Note>
  </>;
}

function TwoSlots() {
  const scene = (left, top, title, a, b, boot, note, color) => {
    const slot = (x, name, [text, slotTone, dash]) => <g><Bar x={x} y={top + 34} w={80} h={42} color={slotTone} dash={dash} strong={!dash} /><Note x={x + 40} y={top + 51} halo="none" weight={700}>{name}</Note><Note x={x + 40} y={top + 68} halo="none">{text}</Note></g>;
    const at = left + (boot === 'A' ? 40 : 134);
    return <g>
      <Label x={left} y={top} anchor="start">{title}</Label>{slot(left, 'A', a)}{slot(left + 94, 'B', b)}
      <path d={`M${at - 7} ${top + 13}h14l-7 12Z`} fill={c.ink} /><Note x={at + 12} y={top + 24} anchor="start">starts</Note><Note x={left} y={top + 94} anchor="start" tone={color}>{note}</Note>
    </g>;
  };
  const good = version => [version, tone.decision];
  return <>
    {scene(12, 20, '1. Write B', good('2.4'), ['2.5', tone.link, '5 3'], 'A', 'A keeps working', tone.decision)}{scene(214, 20, '2. Try B once', good('2.4'), ['2.5', tone.wait], 'B', 'health checks run', tone.wait)}
    <path d="M8 128H392" stroke={c.line} />
    {scene(12, 152, '3. Passed', good('2.4'), good('2.5'), 'B', 'B is approved', tone.decision)}{scene(214, 152, '3. Failed', good('2.4'), ['2.5', tone.fault], 'A', 'back to A by itself', tone.fault)}
  </>;
}

function CanaryWave() {
  const at = index => [26 + (index % 12) * 31.6, 46 + Math.floor(index / 12) * 28];
  return <>
    <Label x={8} y={20} anchor="start">4 canary nodes, then 44 more</Label>
    {Array.from({ length: 48 }, (_, index) => { const [x, y] = at(index); const color = index === 2 ? tone.fault : index < 4 ? tone.decision : tone.idle; return <g key={index}><circle cx={x} cy={y} r="9" fill={color} fillOpacity={index < 4 ? 0.8 : 0.12} stroke={color} strokeWidth="1.8" />{index === 2 && <path d={`M${x + 4} ${y - 3}a5 5 0 1 0 1 5M${x + 5} ${y - 7}v4.5h-4.5`} fill="none" stroke={c.plot} strokeWidth="2.2" />}</g>; })}
    <path d="M137 30V62" stroke={tone.wait} strokeWidth="3" strokeDasharray="6 3" />
    {[[tone.decision, '3 run the new version', 164], [tone.fault, '1 failed and went back to the old one', 184], [tone.idle, '44 held: the rule says stop after any failure', 204]].map(([color, text, y]) => <g key={text}><circle cx="18" cy={y - 5} r="6" fill={color} fillOpacity=".7" stroke={color} /><Note x={32} y={y} anchor="start">{text}</Note></g>)}
  </>;
}

export default {
  'trust-orientation': [190, SharedKey],
  'proof-permission': [184, TwoGates],
  'certificate-parts': [196, CertificateParts],
  'device-identity': [proofHeight + 68, ProveKey],
  'two-certificates': [186, TwoCertificates],
  'attestation-roles': [178, AttestationRoles],
  'secure-provisioning': [ladderHeight(6, joining), JoinLadder],
  'voucher-parts': [174, VoucherParts],
  'ownership-transfer': [194, OwnershipTransfer],
  'firmware-updates': [258, TwoSlots],
  'package-digest': [182, PackageDigest],
  'version-floor': [166, VersionFloor],
  'canary-wave': [214, CanaryWave],
};
